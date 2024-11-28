import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { DeviceGenRecordDoc } from '../entities/device-gen-record.entity';

export class CreateDeviceGenRecordDto extends OmitType(DeviceGenRecordDoc, [
  'genAt',
  'status',
  'series',
  'mfr',
  'seller',
]) {
  @IsOptional()
  @IsMongoId()
  seriesId?: string;

  @IsOptional()
  @IsMongoId()
  sellerId?: string;

  @IsOptional()
  @IsMongoId()
  mfrId?: string;
}
