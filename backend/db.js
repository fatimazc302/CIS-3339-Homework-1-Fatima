import mongoose from 'mongoose';
import { Student } from './models/Student.js';
import { Course } from './models/Course.js';
import { Enrollment } from './models/Enrollment.js';

const RETRY_DELAY_MS = 5000;
const models = [Student, Course, Enrollment];

let schemaReady = false;
let stopping = false;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Hides any user:password part of a connection string before logging it. */
function redactUri(uri) {
  return uri.replace(/\/\/[^@/]+@/, '//***@');
}

/**
 * Creates every collection and index the app needs. Safe to run on every
 * startup: existing collections and indexes are left as they are, and an empty
 * or nonexistent database is initialized automatically.
 */
async function initializeSchema() {
  for (const model of models) {
    await model.createCollection();
    await model.createIndexes();
  }
}

/** True once MongoDB is connected and the collections and indexes exist. */
export function isDatabaseReady() {
  return schemaReady && mongoose.connection.readyState === 1;
}

/**
 * Connects to MongoDB, retrying until it succeeds, so the web server can start
 * (and report a clear error) even if MongoDB is started after the app.
 */
export async function connectToDatabase(uri) {
  mongoose.connection.on('disconnected', () => {
    if (!stopping && schemaReady) console.warn('Lost connection to MongoDB. Waiting for it to come back...');
  });
  mongoose.connection.on('reconnected', () => console.log('Reconnected to MongoDB.'));
  mongoose.connection.on('error', (error) => {
    if (schemaReady) console.error('MongoDB connection error:', error.message);
  });

  while (!stopping) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      await initializeSchema();
      schemaReady = true;
      const { name, host, port } = mongoose.connection;
      console.log(`Connected to MongoDB database "${name}" at ${host}:${port}.`);
      return;
    } catch (error) {
      if (stopping) return;
      console.error(
        `Could not connect to MongoDB at ${redactUri(uri)} (${error.message}). ` +
          `Is MongoDB Community Edition running? Retrying in ${RETRY_DELAY_MS / 1000}s...`,
      );
      await mongoose.disconnect().catch(() => {});
      await sleep(RETRY_DELAY_MS);
    }
  }
}

export async function disconnectFromDatabase() {
  stopping = true;
  await mongoose.disconnect();
}
