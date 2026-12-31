import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { bookingInput, m, seatsLeft, start } from './setup.js';

let ctx;
before(async () => { ctx = await start(); });
after(() => ctx.stop());
const book = async (input) => (await ctx.guest.post('/api/public/bookings').send(input).expect(201)).body.data;

test('a booking is priced by the server and holds its seats', async () => {
  const input = await bookingInput(10, { totalAmount: 1 });
  const { code, phone } = await book(input);
  assert.equal(phone, '01712345678');
  const pkg = await m.Package.findById(input.packageId);
  const booking = await m.Booking.findOne({ code });
  assert.equal(booking.totalAmount, 2 * pkg.price + pkg.childPrice);
  assert.equal(await seatsLeft(input), 7);
});
test('simultaneous bookings cannot oversell a date', async () => {
  const input = await bookingInput(5, { adults: 2, children: 0 });
  const results = await Promise.all(Array.from({ length: 6 }, (_, i) => ctx.guest.post('/api/public/bookings').send({ ...input, phone: `0171234560${i}` })));
  assert.equal(results.filter((r) => r.status === 201).length, 2);
  assert.equal(results.filter((r) => r.status === 409).length, 4);
  assert.equal(await seatsLeft(input), 1);
});
test('lookup needs the matching phone and hides internal data', async () => {
  const { code } = await book(await bookingInput());
  await m.Booking.updateOne({ code }, { internalNote: 'secret note' });
  await ctx.guest.post('/api/public/bookings/lookup').send({ code, phone: '01812345678' }).expect(404);
  const res = await ctx.guest.post('/api/public/bookings/lookup').send({ code, phone: '01712345678' }).expect(200);
  assert.ok(!JSON.stringify(res.body).includes('secret note'));
});
test('cancelling returns seats once and a cancelled booking stays cancelled', async () => {
  const input = await bookingInput(10);
  const { code } = await book(input);
  const { id } = await m.Booking.findOne({ code });
  const cancel = () => ctx.owner.patch(`/api/admin/bookings/${id}/status`).send({ status: 'cancelled' });
  const results = await Promise.all([cancel(), cancel()]);
  assert.equal(results.filter((r) => r.status === 200).length, 1);
  assert.equal(await seatsLeft(input), 10);
  await ctx.owner.patch(`/api/admin/bookings/${id}/status`).send({ status: 'confirmed' }).expect(422);
});
test('a tour cannot be completed before its travel date', async () => {
  const { code } = await book(await bookingInput());
  const { id } = await m.Booking.findOne({ code });
  await ctx.owner.patch(`/api/admin/bookings/${id}/status`).send({ status: 'confirmed' }).expect(200);
  await ctx.owner.patch(`/api/admin/bookings/${id}/status`).send({ status: 'completed' }).expect(422);
});
test('a public booking cannot overwrite an existing customer profile', async () => {
  await m.Customer.create({ name: 'Original Name', phone: '01912345678' });
  await book(await bookingInput(10, { phone: '01912345678', name: 'Someone Else' }));
  assert.equal((await m.Customer.findOne({ phone: '01912345678' })).name, 'Original Name');
});
test('invalid booking input is rejected with field errors', async () => {
  const res = await ctx.guest.post('/api/public/bookings').send(await bookingInput(10, { phone: '12345', adults: 0 })).expect(422);
  assert.ok(res.body.error.details.phone && res.body.error.details.adults);
});
test('documents are checked by content and only staff can open them', async () => {
  const { code, phone } = await book(await bookingInput());
  const send = (buf, name) => ctx.guest.post('/api/public/bookings/documents').field({ code, phone, label: 'NID' }).attach('file', buf, name);
  await send(Buffer.from('<script>alert(1)</script>'), 'nid.jpg').expect(422);
  await send(Buffer.from('%PDF-1.4 test'), 'nid.pdf').expect(201);
  const booking = await m.Booking.findOne({ code });
  const url = `/api/admin/bookings/${booking.id}/documents/${booking.documents[0].id}`;
  await ctx.guest.get(url).expect(401);
  await ctx.owner.get(url).expect(200).expect('Content-Type', /pdf/);
  const { removeDocument } = await import('../src/services/storage.service.js');
  await removeDocument(booking.documents[0].file);
});
test('package edits keep booked seats and protect booked dates', async () => {
  const input = await bookingInput(10);
  await book(input);
  const pkg = (await ctx.owner.get(`/api/admin/packages/${input.packageId}`).expect(200)).body.data;
  const body = { ...pkg, destination: pkg.destination._id };
  const withSeats = (n) => ({ ...body, departures: body.departures.map((d) => (d._id === input.departureId ? { ...d, seatsTotal: n } : d)) });
  await ctx.owner.put(`/api/admin/packages/${pkg._id}`).send(withSeats(20)).expect(200);
  assert.equal(await seatsLeft(input), 17);
  await ctx.owner.put(`/api/admin/packages/${pkg._id}`).send(withSeats(2)).expect(409);
  await ctx.owner.put(`/api/admin/packages/${pkg._id}`).send({ ...body, departures: body.departures.filter((d) => d._id !== input.departureId) }).expect(409);
});
