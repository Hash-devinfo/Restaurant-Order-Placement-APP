import * as Sentry from "@sentry/node";
import { Order } from "../models/Order.js";
import { notifyOrderOverdue } from "./orderNotifications.js";

/** Remind this long after the "ready by" time has passed */
export const OVERDUE_AFTER_MINUTES = 5;
/** Ignore orders whose deadline passed longer ago than this (old leftovers) */
const LOOK_BACK_HOURS = 3;
const CHECK_EVERY_MS = 60 * 1000;
const IN_KITCHEN = ["accepted", "preparing"] as const;

const remindOverdueOrders = async () => {
  const now = Date.now();
  const cutoff = new Date(now - OVERDUE_AFTER_MINUTES * 60 * 1000);
  const oldest = new Date(now - LOOK_BACK_HOURS * 60 * 60 * 1000);

  // Late orders we haven't reminded about for their CURRENT deadline
  const late = await Order.find({
    status: { $in: IN_KITCHEN },
    readyBy: { $lt: cutoff, $gt: oldest },
    $expr: { $ne: ["$overdueNotifiedFor", "$readyBy"] },
  })
    .select("_id readyBy")
    .limit(100)
    .lean();

  for (const { _id, readyBy } of late) {
    if (!readyBy) continue;
    // Claim it first, so a reminder is never sent twice
    const order = await Order.findOneAndUpdate(
      { _id, readyBy, status: { $in: IN_KITCHEN }, overdueNotifiedFor: { $ne: readyBy } },
      { $set: { overdueNotifiedFor: readyBy } },
      { new: true },
    );
    if (!order) continue;

    void notifyOrderOverdue(order, OVERDUE_AFTER_MINUTES);
  }
};

export const startOverdueReminder = () => {
  const run = () =>
    remindOverdueOrders().catch((error) => {
      console.error("❌ Overdue reminder failed:", (error as Error).message);
      Sentry.captureException(error, { tags: { job: "overdue-reminder" } });
    });
  void run();
  setInterval(run, CHECK_EVERY_MS);
  console.log(`⏰ Overdue reminder on: managers are reminded ${OVERDUE_AFTER_MINUTES} min after the ready time`);
};