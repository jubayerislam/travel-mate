// Always keep the development MongoDB in the same folder. Without this the location depends
// on where npm was started, and the 600 MB download would repeat.
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.MONGOMS_DOWNLOAD_DIR ??= path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/.cache/mongodb-memory-server');
