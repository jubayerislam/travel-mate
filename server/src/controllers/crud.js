import { created, notFound, ok, paginate, searchRegex } from '../utils/http.js';

// List/create/update/delete for simple records. Anything with business rules has its own controller.
export function crud(Model, { search = [], populate = '', sort = '-createdAt', beforeCreate, beforeUpdate, beforeDelete } = {}) {
  return {
    async list(req, res) {
      const { q, ...page } = req.valid.query;
      const filter = q ? { $or: search.map((field) => ({ [field]: searchRegex(q) })) } : {};
      const { items, meta } = await paginate(Model.find(filter).sort(sort).populate(populate), Model.countDocuments(filter), page);
      ok(res, items, meta);
    },
    async create(req, res) {
      const body = beforeCreate ? await beforeCreate(req.valid.body, req) : req.valid.body;
      created(res, await Model.create(body));
    },
    async update(req, res) {
      const doc = await Model.findById(req.valid.params.id);
      if (!doc) throw notFound();
      const body = beforeUpdate ? await beforeUpdate(req.valid.body, req, doc) : req.valid.body;
      // A field left empty in the form is cleared, not silently kept.
      for (const key of Object.keys(req.body)) if (body[key] === undefined && Model.schema.path(key)) doc.set(key, undefined);
      doc.set(body);
      await doc.save();
      ok(res, doc);
    },
    async remove(req, res) {
      const doc = await Model.findById(req.valid.params.id);
      if (!doc) throw notFound();
      await beforeDelete?.(doc);
      await doc.deleteOne();
      ok(res, { id: doc.id });
    },
  };
}
