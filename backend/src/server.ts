import "./instrument.js";
import app from "./app.js";
import connectDB from "./config/db.js";
import { startAutoCancel } from "./utils/autoCancel.js";
import { startOverdueReminder } from "./utils/overdueReminder.js";
import { initRealtime } from "./utils/realtime.js";

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  await connectDB(); 

  const server = app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });

  initRealtime(server);
  startAutoCancel();
  startOverdueReminder();
};

startServer();
