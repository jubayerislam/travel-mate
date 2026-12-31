import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { m, signInAs, start } from './setup.js';

let ctx;
before(async () => { ctx = await start(); });
after(() => ctx.stop());

test('admin endpoints need a valid session', async () => {
  for (const path of ['dashboard', 'bookings', 'customers', 'payments', 'staff', 'settings']) await ctx.guest.get(`/api/admin/${path}`).expect(401);
  await ctx.guest.get('/api/admin/bookings').set('Authorization', 'Bearer nonsense').expect(401);
  await ctx.guest.post('/api/auth/login').send({ email: 'owner@example.com', password: 'wrong' }).expect(401);
  await ctx.guest.post('/api/auth/login').send({ email: { $ne: null }, password: 'x' }).expect(422);
});
test('each role reaches only its own areas', async () => {
  const staff = await signInAs(ctx.owner, 'staff');
  const accountant = await signInAs(ctx.owner, 'accountant');
  await staff.get('/api/admin/bookings').expect(200);
  await staff.get('/api/admin/expenses').expect(403);
  await staff.get('/api/admin/dashboard').expect(403);
  await staff.get('/api/admin/staff').expect(403);
  await accountant.get('/api/admin/expenses').expect(200);
  await accountant.post('/api/admin/destinations').send({}).expect(403);
  const b = await m.Booking.findOne({ status: 'pending' });
  await accountant.patch(`/api/admin/bookings/${b.id}/status`).send({ status: 'confirmed' }).expect(403);
});
test('deactivating a user ends their session', async () => {
  const manager = await signInAs(ctx.owner, 'manager');
  await manager.get('/api/admin/bookings').expect(200);
  const s = (await ctx.owner.get('/api/admin/staff').expect(200)).body.data.find((x) => x.role === 'manager');
  await ctx.owner.put(`/api/admin/staff/${s._id}`).send({ ...s, active: false }).expect(200);
  await manager.get('/api/admin/bookings').expect(401);
});
test('an owner cannot lock themselves out', async () => {
  const s = (await ctx.owner.get('/api/admin/staff').expect(200)).body.data.find((x) => x.role === 'owner');
  await ctx.owner.put(`/api/admin/staff/${s._id}`).send({ ...s, role: 'staff' }).expect(422);
  await ctx.owner.delete(`/api/admin/staff/${s._id}`).expect(422);
});
test('public pages have data, and unpublished packages are hidden', async () => {
  const site = (await ctx.guest.get('/api/public/site').expect(200)).body.data;
  assert.ok(!site.settings.enabledPaymentMethods.includes('online'));
  const found = (await ctx.guest.get('/api/public/packages?q=sylhet&travelers=2').expect(200)).body.data;
  assert.equal(found.length, 1);
  await ctx.owner.patch(`/api/admin/packages/${found[0]._id}/published`).send({ published: false }).expect(200);
  await ctx.guest.get(`/api/public/packages/${found[0].slug}`).expect(404);
});
test('destinations: create, clear nothing by accident, protect when in use', async () => {
  const body = { name: 'Kuakata', country: 'Bangladesh', summary: 'Sunrise and sunset beach', image: '/images/beach.jpg' };
  const { _id } = (await ctx.owner.post('/api/admin/destinations').send(body).expect(201)).body.data;
  await ctx.owner.put(`/api/admin/destinations/${_id}`).send({ ...body, popular: true }).expect(200);
  await ctx.owner.delete(`/api/admin/destinations/${_id}`).expect(200);
  const used = await m.Package.findOne();
  await ctx.owner.delete(`/api/admin/destinations/${used.destination}`).expect(409);
  await ctx.owner.post('/api/admin/destinations').send({ ...body, image: 'javascript:alert(1)' }).expect(422);
});
test('settings and agency save', async () => {
  const { agency, settings } = (await ctx.owner.get('/api/admin/settings').expect(200)).body.data;
  await ctx.owner.put('/api/admin/settings/agency').send({ ...agency, name: 'New Name' }).expect(200);
  await ctx.owner.put('/api/admin/settings/site').send({ ...settings, advancePercent: 40 }).expect(200);
  const site = (await ctx.guest.get('/api/public/site').expect(200)).body.data;
  assert.equal(site.agency.name, 'New Name');
  assert.equal(site.settings.advancePercent, 40);
});
test('notifications can be marked read one at a time or all at once', async () => {
  const unread = async () => (await ctx.owner.get('/api/admin/notifications').expect(200)).body;
  const first = await unread();
  assert.ok(first.meta.unread > 1);
  await ctx.owner.post(`/api/admin/notifications/${first.data.find((n) => !n.read)._id}/read`).expect(200);
  assert.equal((await unread()).meta.unread, first.meta.unread - 1);
  await ctx.owner.post('/api/admin/notifications/read').expect(200);
  assert.equal((await unread()).meta.unread, 0);
});
