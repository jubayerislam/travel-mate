// SSLCommerz hosted checkout. Inactive until its store credentials are set in .env.
import { env } from '../config/env.js';
import { Booking, Payment } from '../models/index.js';
import { ApiError } from '../utils/http.js';
import { notify } from './notification.service.js';
import { settlePayment, submitPayment } from './payment.service.js';

const BASE = env.SSLCOMMERZ_LIVE ? 'https://securepay.sslcommerz.com' : 'https://sandbox.sslcommerz.com';
export const gatewayEnabled = Boolean(env.SSLCOMMERZ_STORE_ID && env.SSLCOMMERZ_STORE_PASSWORD);

export async function startCheckout(booking, amount) {
  if (!gatewayEnabled) throw new ApiError(503, 'Online payment is not available right now. Please choose another method');
  const tranId = `${booking.code}-${Date.now().toString(36)}`;
  const payment = await submitPayment(booking, { amount, method: 'online', transactionId: tranId });
  const callback = (result) => `${env.PUBLIC_API_URL}/public/gateway/${result}`;
  const response = await fetch(`${BASE}/gwprocess/v4/api.php`, {
    method: 'POST',
    signal: AbortSignal.timeout(15_000),
    body: new URLSearchParams({
      store_id: env.SSLCOMMERZ_STORE_ID, store_passwd: env.SSLCOMMERZ_STORE_PASSWORD,
      total_amount: String(amount), currency: 'BDT', tran_id: tranId,
      success_url: callback('success'), fail_url: callback('fail'), cancel_url: callback('cancel'), ipn_url: callback('ipn'),
      cus_name: booking.contact.name, cus_email: booking.contact.email || 'customer@example.com', cus_phone: booking.contact.phone,
      cus_add1: booking.contact.address || 'Bangladesh', cus_city: 'Dhaka', cus_country: 'Bangladesh',
      shipping_method: 'NO', product_name: booking.packageTitle, product_category: 'Travel', product_profile: 'travel-vertical',
    }),
  }).then((r) => r.json()).catch(() => null);
  if (response?.status !== 'SUCCESS') {
    await Payment.updateOne({ _id: payment._id, status: 'pending' }, { status: 'rejected', note: 'Gateway session failed' });
    throw new ApiError(502, 'The payment gateway did not respond. Please try again');
  }
  return response.GatewayPageURL;
}

// Callback bodies can be forged, so the result is always confirmed with SSLCommerz directly.
export async function confirmCheckout(valId) {
  if (!gatewayEnabled || !valId) return null;
  const query = new URLSearchParams({ val_id: valId, store_id: env.SSLCOMMERZ_STORE_ID, store_passwd: env.SSLCOMMERZ_STORE_PASSWORD, format: 'json' });
  const result = await fetch(`${BASE}/validator/api/validationserverAPI.php?${query}`, { signal: AbortSignal.timeout(15_000) }).then((r) => r.json());
  if (!['VALID', 'VALIDATED'].includes(result.status)) return null;
  const payment = await Payment.findOne({ method: 'online', transactionId: result.tran_id });
  if (!payment || result.currency_type !== 'BDT' || Number(result.currency_amount ?? result.amount) !== payment.amount) return null;
  const booking = await Booking.findById(payment.booking);
  if (payment.status === 'pending') {
    try {
      await settlePayment(payment._id, 'verified');
      await notify('payment', 'Online payment received', `${booking.contact.name} · ${booking.code}`, `/admin/bookings/${booking.id}`);
    } catch (err) {
      // Success redirect and IPN can arrive together; the second one is harmless.
      if (err.status !== 409) throw err;
    }
  }
  return booking;
}
export const abandonCheckout = (tranId) =>
  Payment.updateOne({ method: 'online', transactionId: String(tranId), status: 'pending' }, { note: 'Customer left the gateway page' });
