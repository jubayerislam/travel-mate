import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { bookingInput, m, start } from './setup.js';

let ctx;
before(async () => { ctx = await start(); });
after(() => ctx.stop());
async function newBooking() {
  const { code } = (await ctx.guest.post('/api/public/bookings').send(await bookingInput()).expect(201)).body.data;
  return m.Booking.findOne({ code });
}
const pay = (b, body) => ctx.owner.post(`/api/admin/bookings/${b.id}/payments`).send({ method: 'cash', ...body });
const paid = async (b) => (await m.Booking.findById(b.id)).paidAmount;

test('partial payments add up and cannot exceed the total', async () => {
  const b = await newBooking();
  await pay(b, { amount: 1000 }).expect(201);
  await pay(b, { amount: b.totalAmount }).expect(422);
  await pay(b, { amount: b.totalAmount - 1000 }).expect(201);
  assert.equal(await paid(b), b.totalAmount);
  assert.equal(await m.Payment.countDocuments({ booking: b._id }), 2);
});
test('simultaneous full payments are counted once', async () => {
  const b = await newBooking();
  const results = await Promise.all([1, 2, 3].map(() => pay(b, { amount: b.totalAmount })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 422, 422]);
  assert.equal(await paid(b), b.totalAmount);
});
test('a customer payment counts only after staff verify it, and only once', async () => {
  const b = await newBooking();
  const body = { code: b.code, phone: b.contact.phone, amount: 2000, method: 'bkash', transactionId: 'abc123xyz' };
  await ctx.guest.post('/api/public/bookings/payments').send(body).expect(201);
  await ctx.guest.post('/api/public/bookings/payments').send(body).expect(409);
  assert.equal(await paid(b), 0);
  const p = await m.Payment.findOne({ transactionId: 'ABC123XYZ' });
  const verify = () => ctx.owner.patch(`/api/admin/payments/${p.id}`).send({ status: 'verified' });
  const results = await Promise.all([verify(), verify()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  assert.equal(await paid(b), 2000);
});
test('refunds are limited to what was paid and lower the revenue', async () => {
  const b = await newBooking();
  await pay(b, { amount: 3000 }).expect(201);
  const revenue = async () => (await ctx.owner.get('/api/admin/dashboard').expect(200)).body.data.totals.revenue;
  const before = await revenue();
  await pay(b, { amount: 4000, kind: 'refund' }).expect(422);
  await pay(b, { amount: 1000, kind: 'refund' }).expect(201);
  assert.equal(await paid(b), 2000);
  assert.equal(await revenue(), before - 1000);
});
test('tour profit is income minus expenses', async () => {
  const b = await newBooking();
  const row = async () => (await ctx.owner.get('/api/admin/reports').expect(200)).body.data.tours.find((t) => t._id === String(b.package));
  const before = await row();
  await pay(b, { amount: 5000 }).expect(201);
  await ctx.owner.post('/api/admin/expenses').send({ title: 'Bus', category: 'transport', amount: 1500, date: new Date(), package: b.package }).expect(201);
  assert.equal((await row()).profit, before.profit + 3500);
});
test('invoice is a PDF and handles Bangla names', async () => {
  const b = await newBooking();
  await m.Booking.updateOne({ _id: b._id }, { 'contact.name': 'ফারহানা আক্তার' });
  const res = await ctx.owner.get(`/api/admin/bookings/${b.id}/invoice`).buffer(true).parse((r, cb) => { const c = []; r.on('data', (d) => c.push(d)); r.on('end', () => cb(null, Buffer.concat(c))); }).expect(200);
  assert.equal(res.body.toString('latin1', 0, 5), '%PDF-');
});
test('online checkout is refused until the gateway is configured', async () => {
  const b = await newBooking();
  await ctx.guest.post('/api/public/bookings/checkout').send({ code: b.code, phone: b.contact.phone, amount: 1000 }).expect(503);
  await ctx.guest.post('/api/public/gateway/success').type('form').send({ val_id: 'forged' }).expect(303).expect('Location', /payment=failed/);
});
