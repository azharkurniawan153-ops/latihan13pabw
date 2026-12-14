import { UnprocessableEntityException } from '@nestjs/common';
import { existsSync, mkdirSync, unlinkSync } from 'node:fs';
import { extname } from 'node:path';
import { diskStorage } from 'multer';

const UPLOAD_DIR = 'uploads/posts';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc',
  '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.txt', '.zip',
];

mkdirSync(UPLOAD_DIR, { recursive: true });

export function deleteStoredFile(filePath) {
  if (filePath && existsSync(filePath)) unlinkSync(filePath);
}

function fileError(message) {
  return new UnprocessableEntityException({ message, errors: { file: [message] } });
}

export function validateFileSize(file) {
  if (file && file.size > MAX_FILE_SIZE) {
    deleteStoredFile(file.path);
    throw fileError('Ukuran file maksimal 5 MB.');
  }
}

export const postFileOptions = {
  storage: diskStorage({
    destination: UPLOAD_DIR,
    filename: (request, file, callback) => {
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      callback(null, name + extname(file.originalname).toLowerCase());
    },
  }),
  fileFilter: (request, file, callback) => {
    const ext = extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return callback(fileError('Tipe file tidak diizinkan.'), false);
    }
    callback(null, true);
  },
};
