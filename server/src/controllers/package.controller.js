import { Booking, Destination, Package } from '../models/index.js';
import { ApiError, created, notFound, ok, paginate, searchRegex } from '../utils/http.js';
import { formatDate, uniqueSlug } from '../utils/text.js';

const SORTS = { newest: '-featured -createdAt', price: 'price', '-price': '-price', rating: '-ratingAverage' };
const DEST = { path: 'destination', select: 'name slug country' };

const publicView = (doc) => {
  const p = doc.toObject();
  p.departures = p.departures.filter((d) => d.date > new Date()).sort((a, b) => a.date - b.date).map(({ guide, ...d }) => d);
  return p;
};

export async function listPublic(req, res) {
  const { page, limit, q, destination, category, maxPrice, date, travelers, featured, sort } = req.valid.query;
  const filter = { published: true };
  if (category) filter.category = category;
  if (featured) filter.featured = true;
  if (maxPrice) filter.price = { $lte: maxPrice };
  if (destination) filter.destination = (await Destination.findOne({ slug: destination }))?._id ?? null;
  if (q) {
    const rx = searchRegex(q);
    const places = await Destination.find({ $or: [{ name: rx }, { country: rx }] }).distinct('_id');
    filter.$or = [{ title: rx }, { summary: rx }, { destination: { $in: places } }];
  }
  if (date || travelers) {
    const from = date ? new Date(`${date}T00:00:00+06:00`) : new Date();
    filter.departures = { $elemMatch: { date: { $gte: from > new Date() ? from : new Date() }, seatsLeft: { $gte: travelers ?? 1 } } };
  }
  const { items, meta } = await paginate(Package.find(filter).sort(SORTS[sort]).populate(DEST), Package.countDocuments(filter), { page, limit });
  ok(res, items.map(publicView), meta);
}
export async function getPublic(req, res) {
  const pkg = await Package.findOne({ slug: String(req.params.slug), published: true }).populate(DEST);
  if (!pkg) throw notFound('Tour package');
  ok(res, publicView(pkg));
}

export async function list(req, res) {
  const { q, ...page } = req.valid.query;
  const filter = q ? { title: searchRegex(q) } : {};
  const { items, meta } = await paginate(Package.find(filter).sort('-createdAt').populate(DEST), Package.countDocuments(filter), page);
  ok(res, items, meta);
}
export async function get(req, res) {
  const pkg = await Package.findById(req.valid.params.id).populate(DEST);
  if (!pkg) throw notFound('Tour package');
  ok(res, pkg);
}
export async function create(req, res) {
  const { departures, ...body } = req.valid.body;
  if (!(await Destination.exists({ _id: body.destination }))) throw new ApiError(422, 'Choose a destination', { destination: 'Choose a destination' });
  created(res, await Package.create({
    ...body,
    slug: await uniqueSlug(Package, body.title),
    departures: departures.map(({ _id, ...d }) => ({ ...d, seatsLeft: d.seatsTotal })),
  }));
}

// Tour dates are changed one at a time with guarded updates, because customers may be
// booking seats while staff edit the package.
async function syncDepartures(pkg, wanted) {
  const keep = new Set(wanted.filter((d) => d._id).map((d) => d._id));
  for (const old of pkg.departures) {
    if (keep.has(old.id)) continue;
    const booked = await Booking.exists({ package: pkg._id, departureId: old._id, status: { $ne: 'cancelled' } });
    if (booked) throw new ApiError(409, `${formatDate(old.date)} has bookings, so it cannot be removed`);
    await Package.updateOne({ _id: pkg._id }, { $pull: { departures: { _id: old._id, seatsLeft: old.seatsTotal } } });
  }
  for (const d of wanted) {
    const old = d._id && pkg.departures.id(d._id);
    if (!old) {
      await Package.updateOne({ _id: pkg._id }, { $push: { departures: { date: d.date, seatsTotal: d.seatsTotal, seatsLeft: d.seatsTotal, guide: d.guide } } }, { runValidators: true });
      continue;
    }
    if (d.date.getTime() !== old.date.getTime() && (await Booking.exists({ package: pkg._id, departureId: old._id, status: { $ne: 'cancelled' } }))) {
      throw new ApiError(409, `${formatDate(old.date)} has bookings, so its date cannot be changed`);
    }
    const change = d.seatsTotal - old.seatsTotal;
    const result = await Package.updateOne(
      { _id: pkg._id, departures: { $elemMatch: { _id: old._id, seatsTotal: old.seatsTotal, seatsLeft: { $gte: Math.max(0, -change) } } } },
      { $set: { 'departures.$.date': d.date, 'departures.$.guide': d.guide ?? null }, $inc: { 'departures.$.seatsTotal': change, 'departures.$.seatsLeft': change } },
    );
    if (!result.matchedCount) throw new ApiError(409, `More seats than that are already booked for ${formatDate(old.date)}`);
  }
}
export async function update(req, res) {
  const pkg = await Package.findById(req.valid.params.id);
  if (!pkg) throw notFound('Tour package');
  const { departures, regularPrice, ...body } = req.valid.body;
  await syncDepartures(pkg, departures);
  const saved = await Package.findByIdAndUpdate(
    pkg._id,
    { $set: { ...body, ...(regularPrice && { regularPrice }) }, ...(!regularPrice && { $unset: { regularPrice: 1 } }) },
    { new: true, runValidators: true },
  );
  ok(res, saved);
}
export async function setPublished(req, res) {
  const pkg = await Package.findByIdAndUpdate(req.valid.params.id, { published: req.valid.body.published }, { new: true });
  if (!pkg) throw notFound('Tour package');
  ok(res, pkg);
}
export async function remove(req, res) {
  const { id } = req.valid.params;
  if (await Booking.exists({ package: id })) throw new ApiError(409, 'This package has bookings. Unpublish it instead of deleting it');
  if (!(await Package.findByIdAndDelete(id))) throw notFound('Tour package');
  ok(res, { id });
}
