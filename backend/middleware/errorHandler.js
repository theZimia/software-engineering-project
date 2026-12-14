// middleware/errorHandler.js
// Every error thrown anywhere in the API ends up here and becomes a clean JSON
// response:   { "message": "...", "errors": { "field": "..." } }
// (Express 5 forwards errors from async controllers to this handler automatically.)

import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

// Used for unknown /api/... URLs
export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express recognises an error handler by its FOUR parameters (err, req, res, next).
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors });
  }

  // Problems with the uploaded picture
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'The image is too large. Maximum size is 2 MB.'
        : 'Only JPG, PNG or WEBP images are allowed.';
    return res.status(400).json({ message, errors: { image: message } });
  }

  // Broken JSON sent by the client
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON.' });
  }

  // Anything else is OUR bug: log the details for the developers,
  // but never leak them (SQL, file paths...) to the browser.
  console.error('Unexpected error:', err);
  res.status(500).json({ message: 'Something went wrong on the server. Please try again.' });
}
