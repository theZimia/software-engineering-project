// utils/httpError.js
// A small Error class that carries an HTTP status code.
//
//   throw new HttpError(404, 'Food not found');
//   throw new HttpError(400, 'Please fix the form.', { price: 'Price must be positive' });
//
// The error handler (middleware/errorHandler.js) turns it into a JSON response:
//   { message: '...', errors: { field: 'message' } }   <- `errors` is optional

export class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors; // optional object: { fieldName: 'message for that field' }
  }
}
