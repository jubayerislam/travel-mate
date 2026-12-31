// Runs a real mongod for local development so MongoDB does not have to be installed.
// Data is kept in server/.data/db between runs. Do not use this in production.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import './mongo-binary.js';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { ROOT } from '../src/config/env.js';

const PORT = 27018;
const inUse = await new Promise((resolve) => {
  const socket = net.connect(PORT, '127.0.0.1', () => { socket.destroy(); resolve(true); });
  socket.on('error', () => resolve(false));
});

if (inUse) {
  console.log(`Port ${PORT} already has a database running, using that one`);
  setInterval(() => {}, 1 << 30);
} else {
  const dbPath = path.join(ROOT, '.data/db');
  fs.mkdirSync(dbPath, { recursive: true });
  const db = await MongoMemoryServer.create({
    instance: { port: PORT, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' },
  });
  console.log(`Development MongoDB ready on ${db.getUri()}`);
  const stop = async () => { await db.stop({ doCleanup: false }); process.exit(0); };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}
