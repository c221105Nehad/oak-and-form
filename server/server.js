import app from './app.js';
import env from './config/env.js';
import connectDB from './config/db.js';
import { cancelExpiredOnlineOrders } from './services/orderService.js';

await connectDB();

const server = app.listen(env.port, () => {
  console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
});

// Release stock held by online-payment orders that were never paid.
const expiryTimer = setInterval(() => {
  cancelExpiredOnlineOrders(60).catch((err) => console.error('Order expiry job failed:', err.message));
}, 15 * 60 * 1000);
expiryTimer.unref();

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  server.close(() => process.exit(1));
});