process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-hs256';
process.env.MONGODB_URI = 'mongodb://unused';
process.env.SMTP_HOST = '';
process.env.CLOUDINARY_CLOUD_NAME = '';
process.env.SSLCOMMERZ_STORE_ID = '';

await import('../scripts/mongo-binary.js');
const { MongoMemoryServer } = await import('mongodb-memory-server');
const { default: mongoose } = await import('mongoose');
const { default: request } = await import('supertest');
const { app } = await import('../src/app.js');
const { seed } = await import('../src/seed/run.js');
export const m = await import('../src/models/index.js');

export async function start() {
  const db = await MongoMemoryServer.create();
  await mongoose.connect(db.getUri('test'));
  await seed({ email: 'owner@example.com', password: 'owner-password' });
  const owner = request.agent(app);
  await owner.post('/api/auth/login').send({ email: 'owner@example.com', password: 'owner-password' }).expect(200);
  return { owner, guest: request(app), stop: async () => { await mongoose.disconnect(); await db.stop(); } };
}
export async function signInAs(owner, role) {
  const email = `${role}@example.com`;
  await owner.post('/api/admin/staff').send({ name: `Test ${role}`, email, phone: '01799999999', role, designation: role, password: 'staff-password' }).expect(201);
  const agent = request.agent(app);
  await agent.post('/api/auth/login').send({ email, password: 'staff-password' }).expect(200);
  return agent;
}
export async function bookingInput(seats = 10, extra = {}) {
  const pkg = await m.Package.findOne({ published: true });
  pkg.departures.push({ date: new Date(Date.now() + 90 * 86_400_000), seatsTotal: seats, seatsLeft: seats });
  await pkg.save();
  return { packageId: pkg.id, departureId: pkg.departures.at(-1).id, adults: 2, children: 1, name: 'Test Traveller', phone: '+8801712345678', paymentMethod: 'bkash', ...extra };
}
export const seatsLeft = async (input) => (await m.Package.findById(input.packageId)).departures.id(input.departureId).seatsLeft;
