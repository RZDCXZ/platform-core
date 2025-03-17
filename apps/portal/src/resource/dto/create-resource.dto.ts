import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

import { ResourceDoc } from '../entities/resource.entity';

export class CreateResourceDto extends OmitType(ResourceDoc, [
  'labels',
  'partner',
]) {
  @IsNotEmpty()
  @IsMongoId()
  partnerId!: string;
}
