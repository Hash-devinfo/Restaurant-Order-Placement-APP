import * as Sentry from "@sentry/node";
import { Order } from "../models/Order.js";
import { notifyOrderDueSoon, notifyOrderOverdue } from "./orderNotifications.js";

/** 1st reminder: this many minutes BEFORE "ready by" (manager only) */
export const REMIND_BEFORE_MINUTES = 5;
/** 2nd reminder: this many minutes AFTER "ready by" (manager + customer) */
export const OVERDUE_AFTER_MINUTES = 5;
/** Ignore orders whose deadline passed longer ago than this (old leftovers) */
const LOOK_BACK_HOURS = 3;
const CHECK_EVERY_MS = 60 * 1000;
const IN_KITCHEN = ["accepted", "preparing"] as const;

/** ⏰ "Due in 5 min" */
const remindDueSoonOrders = async () => {
  const now = new Date();
  const soon = new Date(now.getTime() + REMIND_BEFORE_MINUTES * 60 * 1000);

  // Due within the next 5 min, not reminded yet for this deadline.
  // prepMinutes > 5: a 5-min order would get the reminder the moment it's accepted.
  const dueSoon = await Order.find({
    status: { $in: IN_KITCHEN },
    readyBy: { $gt: now, $lte: soon },
    prepMinutes: { $gt: REMIND_BEFORE_MINUTES },
    $expr: { $ne: ["$reminderSentFor", "$readyBy"] },
  })
    .select("_id readyBy")
    .limit(100)
    .lean();

  for (const { _id, readyBy } of dueSoon) {
    if (!readyBy) continue;
    // Claim it first, so a reminder is never sent twice
    const order = await Order.findOneAndUpdate(
      { _id, readyBy, status: { $in: IN_KITCHEN }, reminderSentFor: { $ne: readyBy } },
      { $set: { reminderSentFor: readyBy } },
      { new: true },
    );
    if (!order) continue;

    void notifyOrderDueSoon(order, REMIND_BEFORE_MINUTES);
  }
};

/** ⏰ "Overdue" — 5 min past the deadline */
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
    const order = await Order.findOneAndUpdate(
      { _id, readyBy, status: { $in: IN_KITCHEN }, overdueNotifiedFor: { $ne: readyBy } },
      { $set: { overdueNotifiedFor: readyBy } },
      { new: true },
    );
    if (!order) continue;

    void notifyOrderOverdue(order, OVERDUE_AFTER_MINUTES);
  }
};

/** Runs both checks every minute */
export const startOverdueReminder = () => {
  const run = async () => {
    try {
      await remindDueSoonOrders();
      await remindOverdueOrders();
    } catch (error) {
      console.error("❌ Order reminder failed:", (error as Error).message);
      Sentry.captureException(error, { tags: { job: "order-reminder" } });
    }
  };
  void run();
  setInterval(run, CHECK_EVERY_MS);
  console.log(
    `⏰ Order reminders on: ${REMIND_BEFORE_MINUTES} min before and ${OVERDUE_AFTER_MINUTES} min after the ready time`,
  );
};