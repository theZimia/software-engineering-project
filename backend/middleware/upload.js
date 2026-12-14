// middleware/upload.js
// Handles food photo uploads from the admin form (multipart/form-data) with "multer".
// Files are saved into backend/uploads/ and the database stores only their web path.

import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import multer from 'multer';
import { UPLOADS_DIR } from '../config/paths.js';

fs.mkdirSync(UPLOADS_DIR, { recursive: true }); // make sure the folder exists

// Only these picture types are accepted. The file EXTENSION on disk is chosen by
// us from the MIME type (never from the user's file name), so nobody can upload "hack.js".
const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, UPLOADS_DIR),
  // Random file name -> two admins uploading "pizza.jpg" never overwrite each other.
  filename: (req, file, callback) => {
    const randomName = crypto.randomBytes(16).toString('hex');
    callback(null, randomName + ALLOWED_TYPES[file.mimetype]);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB, one file
  fileFilter: (req, file, callback) => {
    if (ALLOWED_TYPES[file.mimetype]) return callback(null, true);
    callback(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'image'));
  },
});

// The form field that holds the picture must be named "image".
export const uploadFoodImage = upload.single('image');

// Deletes a previously uploaded picture. Only files that live in /uploads/ are
// touched, so the demo photos in /food-images/ can never be deleted by mistake.
export function deleteUploadedFile(webPath) {
  if (typeof webPath !== 'string' || !webPath.startsWith('/uploads/')) return;
  const fileName = path.basename(webPath); // basename() blocks "../../" tricks
  fs.rm(path.join(UPLOADS_DIR, fileName), { force: true }, () => {});
}
