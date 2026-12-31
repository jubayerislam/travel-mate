import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { escapeHtml, formatDate, taka } from '../utils/text.js';

const transport = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
    })
  : null;

// Email never blocks or fails a booking: problems are logged and the request continues.
export async function sendEmail({ to, subject, heading, lines, replyTo }) {
  if (!to) return;
  if (!transport) {
    if (env.NODE_ENV !== 'test') console.log(`[email not configured] "${subject}"`);
    return;
  }
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#16233f">
    <h2>${escapeHtml(heading)}</h2>${lines.map((l) => `<p>${escapeHtml(l)}</p>`).join('')}</div>`;
  try {
    await transport.sendMail({ from: env.MAIL_FROM, to, replyTo, subject, html, text: [heading, ...lines].join('\n\n') });
  } catch (err) {
    console.error('Email failed:', err.message);
  }
}

const STATUS_LINES = {
  pending: 'We received your booking request. Our team will contact you shortly to confirm it.',
  confirmed: 'Your booking is confirmed. We look forward to travelling with you.',
  cancelled: 'Your booking has been cancelled. Please contact us if this is unexpected.',
  completed: 'Thank you for travelling with us. You can now leave a review from the booking status page.',
};
export function sendBookingEmail(booking) {
  return sendEmail({
    to: booking.contact.email,
    subject: `Booking ${booking.code}: ${booking.status}`,
    heading: booking.packageTitle,
    lines: [
      STATUS_LINES[booking.status],
      `Booking code: ${booking.code}`,
      `Travel date: ${formatDate(booking.travelDate)}`,
      `Total: ${taka(booking.totalAmount)}, paid: ${taka(booking.paidAmount)}, due: ${taka(booking.dueAmount)}`,
      `Check your booking: ${env.CLIENT_URL}/booking-status?code=${booking.code}`,
    ],
  });
}
