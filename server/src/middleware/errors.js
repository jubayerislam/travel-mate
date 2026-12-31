import multer from 'multer';
import { ApiError } from '../utils/http.js';

export const notFoundHandler = () => { throw new ApiError(404, 'Endpoint not found'); };

export function errorHandler(err, req, res, _next) {
  let { status = 500, message, details } = err;
  if (err.code === 11000) {
    status = 409;
    message = `This ${Object.keys(err.keyPattern || { value: 1 }).at(-1)} is already in use`;
  } else if (err.name === 'ValidationError') {
    status = 422;
    message = Object.values(err.errors)[0].message;
  } else if (err instanceof multer.MulterError) {
    status = 422;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'File is larger than 5 MB' : err.message;
  }
  if (status >= 500 && !(err instanceof ApiError)) {
    console.error(req.method, req.originalUrl, err);
    message = 'Something went wrong on our side. Please try again';
  }
  res.status(status).json({ error: { message, details } });
}
