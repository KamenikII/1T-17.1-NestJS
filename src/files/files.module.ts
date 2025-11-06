import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { FilesService } from './files.service';
import { FilesController } from './files.controller';

const uploadsDir = join(process.cwd(), 'uploads');

function ensureUploadsDir(): void {
  if (!existsSync(uploadsDir)) {
    mkdirSync(uploadsDir, { recursive: true });
  }
}

@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          ensureUploadsDir();
          cb(null, uploadsDir);
        },
        filename: (_req, file, cb) => {
          const timestamp = Date.now();
          const random = Math.round(Math.random() * 1e9);
          const safeOriginal = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
          const unique = `${timestamp}-${random}-${safeOriginal}`;
          cb(null, unique);
        },
      }),
      limits: {
        fileSize: 20 * 1024 * 1024, // 20 MB per file
      },
    }),
  ],
  controllers: [FilesController],
  providers: [FilesService],
})
export class FilesModule {}


