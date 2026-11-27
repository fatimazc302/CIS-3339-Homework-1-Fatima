import mongoose from 'mongoose';
import { HttpError, isDuplicateKeyError } from './httpError.js';

/** Maps any thrown error to an HTTP status and a JSON body `{ error, fields? }`. */
export function toErrorResponse(error) {
  if (error instanceof HttpError) {
    const body = { error: error.message };
    if (error.fields) body.fields = error.fields;
    return { status: error.status, body };
  }

  // Malformed or oversized JSON bodies (from express.json()).
  if (error?.type === 'entity.parse.failed') {
    return { status: 400, body: { error: 'The request body must be valid JSON.' } };
  }
  if (error?.type === 'entity.too.large') {
    return { status: 413, body: { error: 'The request body is too large.' } };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(error.errors).map(([path, detail]) => [path, detail.message]),
    );
    return { status: 400, body: { error: 'Please correct the highlighted fields.', fields } };
  }

  if (error instanceof mongoose.Error.CastError) {
    return { status: 400, body: { error: `Invalid value for ${error.path}.` } };
  }

  if (isDuplicateKeyError(error)) {
    return { status: 409, body: { error: 'That record already exists.' } };
  }

  const name = error?.name ?? '';
  if (name.startsWith('MongoServerSelection') || name.startsWith('MongoNetwork') || name === 'MongooseServerSelectionError') {
    return {
      status: 503,
      body: { error: 'The database is not available. Make sure MongoDB is running, then try again.' },
    };
  }

  return { status: 500, body: { error: 'Something went wrong on the server. Please try again.' } };
}

// Express recognizes error handlers by their four arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(error, req, res, next) {
  const { status, body } = toErrorResponse(error);
  if (status >= 500) console.error(`${req.method} ${req.originalUrl} failed:`, error);
  if (res.headersSent) return next(error);
  res.status(status).json(body);
}
