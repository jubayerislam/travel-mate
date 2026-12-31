import path from 'node:path';
import PDFDocument from 'pdfkit';
import { ROOT } from '../config/env.js';
import { Agency, Payment } from '../models/index.js';
import { formatDate, taka } from '../utils/text.js';

const FONTS = path.join(ROOT, 'assets/fonts');
const INK = '#16233f';
const MUTED = '#5d6880';
const LINE = '#d9dfea';

export async function writeInvoice(booking, stream) {
  const [agency, payments] = await Promise.all([Agency.findOne(), Payment.find({ booking: booking._id, status: 'verified' }).sort('paidAt')]);
  const doc = new PDFDocument({ size: 'A4', margin: 50, info: { Title: `Invoice ${booking.code}` } });
  doc.pipe(stream);
  // Hind Siliguri covers English, Bangla and the taka sign.
  doc.registerFont('body', path.join(FONTS, 'HindSiliguri-Regular.ttf'));
  doc.registerFont('bold', path.join(FONTS, 'HindSiliguri-SemiBold.ttf'));
  const [left, right] = [50, 545];
  const text = (str, x, y, { size = 10, font = 'body', color = INK, ...opts } = {}) => doc.font(font).fontSize(size).fillColor(color).text(str, x, y, opts);
  const amount = (str, y, opts) => text(str, right - 150, y, { width: 150, align: 'right', ...opts });
  const rule = (y) => doc.moveTo(left, y).lineTo(right, y).strokeColor(LINE).lineWidth(1).stroke();

  text(agency?.name ?? 'TravelMate', left, 48, { size: 20, font: 'bold' });
  text([agency?.address, agency?.phone, agency?.email].filter(Boolean).join('  |  '), left, 78, { size: 9, color: MUTED, width: 330 });
  text('Invoice', right - 150, 48, { size: 20, font: 'bold', width: 150, align: 'right' });
  amount(booking.code, 78, { color: MUTED });
  amount(formatDate(new Date()), 93, { color: MUTED });
  rule(122);

  text('Billed to', left, 138, { size: 9, color: MUTED });
  text(booking.contact.name, left, 152, { font: 'bold', size: 12, width: 230 });
  text([booking.contact.phone, booking.contact.email, booking.contact.address].filter(Boolean).join('\n'), left, doc.y, { color: MUTED, width: 230 });
  const afterContact = doc.y;
  text('Tour', 310, 138, { size: 9, color: MUTED });
  text(booking.packageTitle, 310, 152, { font: 'bold', size: 12, width: 235 });
  text(`Travel date: ${formatDate(booking.travelDate)}\nStatus: ${booking.status}`, 310, doc.y, { color: MUTED, width: 235 });

  let y = Math.max(afterContact, doc.y) + 26;
  const row = (label, value, opts) => { text(label, left, y, { width: 330, ...opts }); amount(value, y, opts); y += 22; };
  row('Description', 'Amount', { size: 9, color: MUTED });
  rule(y - 5);
  y += 4;
  row(`Adults: ${booking.adults} × ${taka(booking.unitPrice)}`, taka(booking.adults * booking.unitPrice));
  if (booking.children) row(`Children: ${booking.children} × ${taka(booking.childUnitPrice)}`, taka(booking.children * booking.childUnitPrice));
  rule(y);
  y += 10;
  row('Total', taka(booking.totalAmount), { font: 'bold', size: 12 });

  if (payments.length) {
    y += 14;
    row('Payments', '', { size: 9, color: MUTED });
    rule(y - 5);
    y += 4;
    for (const p of payments) {
      if (y > 700) { doc.addPage(); y = 50; }
      row(`${formatDate(p.paidAt)}  ${p.kind === 'refund' ? 'Refund' : 'Payment'} (${p.method})${p.transactionId ? `  ${p.transactionId}` : ''}`, `${p.kind === 'refund' ? '−' : ''}${taka(p.amount)}`);
    }
  }
  rule(y);
  y += 10;
  row('Paid', taka(booking.paidAmount));
  row('Balance due', taka(booking.dueAmount), { font: 'bold', size: 13 });
  if (agency?.licenseNo) text(`Travel agency licence: ${agency.licenseNo}`, left, y + 24, { size: 9, color: MUTED });
  doc.end();
}
