import mongoose from 'mongoose';
import { env, isProd } from './env.js';

mongoose.set('strictQuery', true);

export async function connectDb(uri = env.MONGODB_URI, attempts = isProd ? 20 : Infinity) {
  for (let i = 1; ; i++) {
    try {
      return await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    } catch (err) {
      if (i >= attempts) throw err;
      console.log('Waiting for MongoDB. The first start downloads it, which can take a few minutes');
    }
  }
}
