import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { env, ROOT } from '../config/env.js';

export const PUBLIC_DIR = path.join(ROOT, 'uploads');
const PRIVATE_DIR = path.join(ROOT, 'storage/documents');
const useCloudinary = Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET);
if (useCloudinary) {
  cloudinary.config({ cloud_name: env.CLOUDINARY_CLOUD_NAME, api_key: env.CLOUDINARY_API_KEY, api_secret: env.CLOUDINARY_API_SECRET });
}

const save = async (dir, file) => {
  await fs.mkdir(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.${file.ext}`;
  await fs.writeFile(path.join(dir, name), file.buffer);
  return name;
};

export async function saveImage(file) {
  if (!useCloudinary) return `/api/uploads/${await save(PUBLIC_DIR, file)}`;
  const result = await new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'travelmate', resource_type: 'image' }, (err, res) => (err ? reject(err) : resolve(res)))
      .end(file.buffer);
  });
  return result.secure_url;
}

// Passports and NID scans stay on this server and are only sent to signed-in staff.
export const saveDocument = (file) => save(PRIVATE_DIR, file);
export const documentPath = (name) => path.join(PRIVATE_DIR, path.basename(name));
export const removeDocument = (name) => fs.rm(documentPath(name), { force: true });
