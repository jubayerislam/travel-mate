import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';

await connectDb();
const server = app.listen(env.PORT, () => console.log(`API ready on http://localhost:${env.PORT}/api`));
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0); }));
}
