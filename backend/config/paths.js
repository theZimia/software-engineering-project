// config/paths.js
// Absolute folders used for pictures. One place, so every file agrees on them.

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Demo photos that ship with the project (served at /food-images/...)
export const FOOD_IMAGES_DIR = path.join(backendRoot, 'public', 'food-images');

// Photos uploaded by the admin (served at /uploads/...)
export const UPLOADS_DIR = path.join(backendRoot, 'uploads');

// Web path prefix of uploaded files. Only files under this prefix may be deleted by the app.
export const UPLOADS_URL_PREFIX = '/uploads/';
