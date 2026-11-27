/**
 * An error with an HTTP status code. Route handlers throw these and the
 * central error handler turns them into JSON responses.
 *
 * `fields` maps form field names to messages so the frontend can show the
 * error next to the right input.
 */
export class HttpError extends Error {
  constructor(status, message, fields = undefined) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.fields = fields;
  }
}

export const isDuplicateKeyError = (error) => error?.code === 11000;
