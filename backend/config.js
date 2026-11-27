import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const backendDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(backendDir, '..');

// Load the committed .env from the project root, no matter which directory
// the server is started from.
dotenv.config({ path: path.join(projectRoot, '.env') });

const DEFAULT_MONGODB_URI = 'mongodb://127.0.0.1:27017/cis3339_homework1';

if (!process.env.MONGODB_URI) {
  console.warn(`MONGODB_URI is not set in .env; falling back to ${DEFAULT_MONGODB_URI}`);
}

const port = Number.parseInt(process.env.PORT ?? '3000', 10);

export const config = {
  port: Number.isInteger(port) && port > 0 ? port : 3000,
  mongodbUri: process.env.MONGODB_URI || DEFAULT_MONGODB_URI,
  distDir: path.join(projectRoot, 'dist'),
};
