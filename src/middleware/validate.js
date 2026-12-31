import { ApiError } from '../utils/http.js';

// Parsed input is placed on req.valid; controllers never read raw input.
export const validate = (schemas) => (req, _res, next) => {
  req.valid = {};
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part] ?? {});
    if (!result.success) {
      const details = Object.fromEntries(result.error.issues.map((i) => [i.path.join('.') || part, i.message]));
      throw new ApiError(422, Object.values(details)[0], details);
    }
    req.valid[part] = result.data;
  }
  next();
};
