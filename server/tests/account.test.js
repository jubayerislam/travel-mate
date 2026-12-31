import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import request from 'supertest';
import { app } from '../src/app.js';
import { bookingInput, m, signInAs, start } from './setup.js';

let ctx;
before(async () => { ctx = await start(); });
after(() => ctx.stop());
const join = async (phone, extra = {}) => {
  const agent = request.agent(app);
  await agent.post('/api/account/register').send({ name: 'Test Customer', phone, password: 'customer-pass', ...extra }).expect(201);
  return agent;
};
const mine = async (agent) => (await agent.get('/api/account/bookings').expect(200)).body.data;

test('a customer can register, sign out and sign in again', async () => {
  const agent = await join('+880 1712-000001');
  assert.equal((await agent.get('/api/account/session')).body.data.phone, '01712000001');
  await agent.post('/api/account/logout').expect(200);
  assert.equal((await agent.get('/api/account/session').expect(200)).body.data, null);
  await agent.get('/api/account/bookings').expect(401);
  await agent.post('/api/account/login').send({ phone: '01712000001', password: 'wrong-pass' }).expect(401);
  await agent.post('/api/account/login').send({ phone: '01712000001', password: 'customer-pass' }).expect(200);
  await agent.post('/api/account/register').send({ name: 'Other', phone: '01712000001', password: 'customer-pass' }).expect(409);
  const row = await m.Account.findOne({ phone: '01712000001' }).select('+password');
  assert.notEqual(row.password, 'customer-pass');
});
test('customer and staff sessions never open each other’s areas', async () => {
  const agent = await join('01712000002');
  await agent.get('/api/admin/bookings').expect(401);
  await agent.get('/api/auth/me').expect(401);
  const cookie = (await agent.post('/api/account/login').send({ phone: '01712000002', password: 'customer-pass' })).headers['set-cookie'][0].split(';')[0];
  const token = cookie.split('=')[1];
  await ctx.guest.get('/api/admin/bookings').set('Authorization', `Bearer ${token}`).expect(401);
  await ctx.guest.get('/api/admin/bookings').set('Cookie', `tm_session=${token}`).expect(401);
  await ctx.owner.get('/api/account/bookings').expect(401);
});
test('registering with a phone number does not reveal that number’s bookings', async () => {
  const { code } = (await ctx.guest.post('/api/public/bookings').send(await bookingInput(10, { phone: '01712000003' })).expect(201)).body.data;
  const agent = await join('01712000003');
  assert.deepEqual(await mine(agent), []);
  await agent.post('/api/account/bookings').send({ code, phone: '01812000003' }).expect(404);
  await agent.post('/api/account/bookings').send({ code, phone: '01712000003' }).expect(200);
  assert.equal((await mine(agent))[0].code, code);
  const other = await join('01712000004');
  await other.post('/api/account/bookings').send({ code, phone: '01712000003' }).expect(409);
  assert.deepEqual(await mine(other), []);
});
test('a booking made while signed in is saved to the account', async () => {
  const agent = await join('01712000005');
  const { code } = (await agent.post('/api/public/bookings').send(await bookingInput(10, { phone: '01912000005' })).expect(201)).body.data;
  const list = await mine(agent);
  assert.deepEqual(list.map((b) => b.code), [code]);
  assert.ok(!('internalNote' in list[0]));
});
test('changing the password ends other sessions', async () => {
  const agent = await join('01712000006');
  const phone2 = request.agent(app);
  await phone2.post('/api/account/login').send({ phone: '01712000006', password: 'customer-pass' }).expect(200);
  await agent.put('/api/account/password').send({ currentPassword: 'nope', newPassword: 'brand-new-pass' }).expect(422);
  await agent.put('/api/account/password').send({ currentPassword: 'customer-pass', newPassword: 'brand-new-pass' }).expect(200);
  await agent.get('/api/account/bookings').expect(200);
  await phone2.get('/api/account/bookings').expect(401);
});
test('a manager can reset a customer’s password, and booking staff cannot', async () => {
  const agent = await join('01712000007');
  const { id } = await m.Customer.findOne({ phone: '01712000007' });
  const staff = await signInAs(ctx.owner, 'staff');
  await staff.post(`/api/admin/customers/${id}/password`).expect(403);
  const { password } = (await ctx.owner.post(`/api/admin/customers/${id}/password`).expect(200)).body.data;
  await agent.get('/api/account/bookings').expect(401);
  await agent.post('/api/account/login').send({ phone: '01712000007', password }).expect(200);
  const { hasAccount, customer } = (await ctx.owner.get(`/api/admin/customers/${id}`).expect(200)).body.data;
  assert.ok(hasAccount && !('password' in customer));
});
