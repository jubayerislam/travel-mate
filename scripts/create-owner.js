// Creates the first owner plus starting settings, using SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD.
import mongoose from 'mongoose';
import { connectDb } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { Agency, Setting, Staff, User } from '../src/models/index.js';

const { SEED_OWNER_EMAIL: email, SEED_OWNER_PASSWORD: password } = env;
if (!email || password.length < 8) throw new Error('Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD (8+ characters)');
await connectDb();
if (await User.exists({ role: 'owner' })) console.log('An owner already exists. Nothing was changed.');
else {
  const phone = '01700000000';
  const user = await User.create({ name: 'Owner', email, password, role: 'owner' });
  await Staff.create({ user: user._id, phone, designation: 'Owner' });
  if (!(await Agency.exists({}))) await Agency.create({ name: 'My Travel Agency', phone, email });
  if (!(await Setting.exists({ key: 'site' }))) await Setting.create({ key: 'site', heroTitle: 'Where would you like to go?' });
  console.log(`Owner ${email} created. Sign in and complete Settings before opening the site to customers.`);
}
await mongoose.disconnect();
