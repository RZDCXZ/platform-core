import {
  Body,
  Controller,
  Post,
  Request,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Express } from 'express';

import { RequestWithPassport } from 'src/auth';

import { UploadFileDto } from './dto/upload-file.dto';
import { UploadFile } from './entities/upload-file.entity';
import { UploaderService } from './uploader.service';

@ApiTags('upload-file')
@ApiBearerAuth()
@Controller('upload-file')
export class UploaderController {
  constructor(private readonly uploaderService: UploaderService) {}

  @Post()
  @ApiOperation({ operationId: 'uploadFile' })
  @ApiConsumes('multipart/form-data')
  @ApiCreatedResponse({
    description: 'The uploaded file info.',
    type: UploadFile,
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @Request() req: RequestWithPassport,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UploadFileDto,
  ) {
    return this.uploaderService.upload(file, req.user.subject, body.dir);
  }
}
