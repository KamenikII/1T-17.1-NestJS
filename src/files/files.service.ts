import { Injectable, NotFoundException } from '@nestjs/common';
import { StoredFile } from './entities/file.entity';

@Injectable()
export class FilesService {
  private files: StoredFile[] = [];
  private nextId = 1;

  record(file: Express.Multer.File): StoredFile {
    const newRecord: StoredFile = {
      id: this.nextId++,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      filename: file.filename,
      createdAt: new Date(),
    };
    this.files.push(newRecord);
    return newRecord;
  }

  findAll(): StoredFile[] {
    return this.files;
  }

  findOne(id: number): StoredFile {
    const found = this.files.find((f) => f.id === id);
    if (!found) throw new NotFoundException(`File with id ${id} not found`);
    return found;
  }
}


