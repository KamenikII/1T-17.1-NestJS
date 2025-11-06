import {
  Controller,
  Get,
  Post,
  Param,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
  Res,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { join } from 'path';
import { FilesService } from './files.service';
import { StoredFile } from './entities/file.entity';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file'))
  uploadSingle(@UploadedFile() file?: Express.Multer.File): StoredFile {
    if (!file) throw new BadRequestException('No file uploaded');
    return this.filesService.record(file);
  }

  @Post('many')
  @UseInterceptors(FilesInterceptor('files', 10))
  uploadMany(@UploadedFiles() files?: Express.Multer.File[]): StoredFile[] {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }
    return files.map((f) => this.filesService.record(f));
  }

  @Get()
  list(): StoredFile[] {
    return this.filesService.findAll();
  }

  @Get(':id')
  getOne(@Param('id') id: string): StoredFile {
    return this.filesService.findOne(Number(id));
  }

  @Get(':id/download')
  download(@Param('id') id: string, @Res() res: Response): void {
    const file = this.filesService.findOne(Number(id));
    const absolutePath = join(process.cwd(), 'uploads', file.filename);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${file.originalName}"`);
    res.sendFile(absolutePath);
  }
}


