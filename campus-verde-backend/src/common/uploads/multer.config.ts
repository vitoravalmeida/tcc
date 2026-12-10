import * as fs from 'node:fs';
import * as path from 'node:path';
import multer, { StorageEngine } from 'multer';
import { Request } from 'express';
import { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface'; // Importação do tipo do NestJS
import { BadRequestException } from '@nestjs/common';

const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const maxFileSizeInBytes = 5 * 1024 * 1024;

const appRootDir = path.resolve(__dirname, '..', '..', '..');

function sanitizeBaseName(fileName: string): string {
  return path
    .parse(fileName)
    .name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

/**
 * Retorna as opções de configuração do Multer compatíveis com o FileInterceptor.
 */
export function createMulterUpload(folderName: string): MulterOptions {
  const uploadDir = path.join(appRootDir, 'public', 'uploads', folderName);

  const localStorage: StorageEngine = multer.diskStorage({
    destination: (_req, _file, callback) => {

      fs.mkdirSync(uploadDir, { recursive: true });
      callback(null, uploadDir);
    },
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase() || '.bin';
      const baseName = sanitizeBaseName(file.originalname) || 'file';
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      callback(null, `${uniqueSuffix}-${baseName}${extension}`);
    },
  });

  // Retorna apenas o objeto de opções (sem chamar o multer() encapsulado)
  return {
    storage: localStorage,
    fileFilter: (_req: Request, file: Express.Multer.File, callback: any) => {
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(
          new BadRequestException(
            'Formato de arquivo inválido. Apenas imagens (JPG, PNG, WEBP, GIF) são permitidas.',
          ),
          false,
        );
      }
      callback(null, true);
    },
    limits: {
      fileSize: maxFileSizeInBytes,
    },
  };
}

export function getLocalFileUrl(folderName: string, file: Express.Multer.File): string {
  if (!file.filename) {
    throw new Error('Arquivo local não encontrado.');
  }
  return `uploads/${folderName}/${file.filename}`;
}

export async function removeLocalFile(file?: Express.Multer.File): Promise<void> {
  if (!file?.path) return;

  try {
    await fs.promises.unlink(file.path);
  } catch (error: any) {
    if (error?.code !== 'ENOENT') {
      console.error('Erro ao remover arquivo temporário:', error);
    }
  }
}

export async function removeStoredFile( fileUrl: string ): Promise<void> {
    if (!fileUrl) return;

    const publicDir = path.resolve(appRootDir, 'public');
    const filePath = path.resolve(publicDir, fileUrl);

    const relativePath = path.relative(publicDir, filePath);

    if (
        relativePath.startsWith('..') ||
        path.isAbsolute(relativePath)
    ) {
        throw new Error('Invalid stored file path');
    }

    try {
        await fs.promises.unlink(filePath);
    } catch (error: unknown) {
        if (
            (error as NodeJS.ErrnoException).code !== 'ENOENT'
        ) {
            throw error;
        }
    }
}