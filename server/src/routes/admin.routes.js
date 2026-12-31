import { Router } from 'express';
import * as admin from '../controllers/admin.controller.js';
import * as bookings from '../controllers/booking.controller.js';
import * as packages from '../controllers/package.controller.js';
import * as resources from '../controllers/resources.controller.js';
import { allow, requireAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import * as v from '../validators/index.js';

const r = Router();
r.use(requireAuth);

const manager = allow('manager');
const finance = allow('manager', 'accountant');
const desk = allow('manager', 'staff');
const ownerOnly = allow();
const byId = validate({ params: v.idParam });
const list = validate({ query: v.listQuery });
const edit = (body) => validate({ params: v.idParam, body });

r.get('/dashboard', finance, admin.dashboard);
r.get('/reports', finance, validate({ query: v.reportQuery }), admin.reports);
r.post('/uploads', manager, uploadImages, admin.upload);

r.get('/packages', list, packages.list);
r.get('/packages/:id', byId, packages.get);
r.post('/packages', manager, validate({ body: v.packageBody }), packages.create);
r.put('/packages/:id', manager, edit(v.packageBody), packages.update);
r.patch('/packages/:id/published', manager, edit(v.publishBody), packages.setPublished);
r.delete('/packages/:id', manager, byId, packages.remove);

r.get('/bookings', validate({ query: v.bookingQuery }), bookings.list);
r.get('/bookings/:id', byId, bookings.get);
r.get('/bookings/:id/invoice', byId, bookings.invoice);
r.get('/bookings/:id/documents/:documentId', desk, byId, bookings.document);
r.post('/bookings', desk, validate({ body: v.bookingBody }), bookings.create);
r.put('/bookings/:id', desk, edit(v.bookingUpdate), bookings.update);
r.patch('/bookings/:id/status', desk, edit(v.statusBody), bookings.changeStatus);
r.post('/bookings/:id/payments', finance, edit(v.paymentBody), bookings.addPayment);

r.get('/payments', finance, validate({ query: v.paymentQuery }), admin.listPayments);
r.patch('/payments/:id', finance, edit(v.settleBody), admin.settle);

function mount(path, controller, body, read, write) {
  r.get(path, read, list, controller.list);
  r.post(path, write, validate({ body }), controller.create);
  r.put(`${path}/:id`, write, edit(body), controller.update);
  r.delete(`${path}/:id`, write, byId, controller.remove);
}
const anyone = (_req, _res, next) => next();
mount('/destinations', resources.destinations, v.destinationBody, anyone, manager);
mount('/guides', resources.guides, v.guideBody, anyone, manager);
mount('/expenses', resources.expenses, v.expenseBody, finance, finance);
mount('/customers', resources.customers, v.customerBody, anyone, desk);
r.get('/customers/:id', byId, admin.customerProfile);
r.post('/customers/:id/password', manager, byId, admin.resetCustomerPassword);

r.get('/reviews', manager, list, admin.listReviews);
r.patch('/reviews/:id', manager, edit(v.reviewUpdate), admin.moderateReview);
r.delete('/reviews/:id', manager, byId, admin.removeReview);

r.get('/staff', ownerOnly, list, admin.listStaff);
r.post('/staff', ownerOnly, validate({ body: v.staffCreate }), admin.createStaff);
r.put('/staff/:id', ownerOnly, edit(v.staffUpdate), admin.updateStaff);
r.delete('/staff/:id', ownerOnly, byId, admin.removeStaff);

r.get('/notifications', list, admin.getNotifications);
r.post('/notifications/read', admin.readNotifications);
r.post('/notifications/:id/read', byId, admin.readNotifications);

r.get('/settings', manager, admin.getSettings);
r.put('/settings/agency', ownerOnly, validate({ body: v.agencyBody }), admin.saveAgency);
r.put('/settings/site', manager, validate({ body: v.settingsBody }), admin.saveSettings);
export default r;
