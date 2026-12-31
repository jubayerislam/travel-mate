import multer from 'multer';
import { ApiError } from '../utils/http.js';

const SIGNATURES = [
  { mime: 'image/jpeg', ext: 'jpg', test: (b) => b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) },
  { mime: 'image/png', ext: 'png', test: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) },
  { mime: 'image/webp', ext: 'webp', test: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP' },
  { mime: 'application/pdf', ext: 'pdf', test: (b) => b.toString('latin1', 0, 5) === '%PDF-' },
];

const memory = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 8 } });

// The type comes from the file's own bytes, never from the name or header the client sent.
const checkType = (allowPdf) => (req, _res, next) => {
  const files = req.files ?? (req.file ? [req.file] : []);
  if (!files.length) throw new ApiError(422, 'Please choose a file');
  for (const file of files) {
    const type = SIGNATURES.find((s) => s.test(file.buffer));
    if (!type || (type.ext === 'pdf' && !allowPdf)) throw new ApiError(422, allowPdf ? 'Only JPG, PNG, WebP or PDF files are allowed' : 'Only JPG, PNG or WebP images are allowed');
    file.mimetype = type.mime;
    file.ext = type.ext;
  }
  next();
};
export const uploadImages = [memory.array('images', 8), checkType(false)];
export const uploadDocument = [memory.single('file'), checkType(true)];
