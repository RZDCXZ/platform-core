import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { PalDeviceDoc } from '../entities/device.entity';

export class CreatePalDeviceDto extends OmitType(PalDeviceDoc, [
  'mfr',
  'seller',
  'series',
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
