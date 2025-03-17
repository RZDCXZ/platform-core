import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

import { ResourceLabelDoc } from '../entities/resource-label.entity';

export class CreateResourceLabelDto extends OmitType(ResourceLabelDoc, [
  'resourceCount',
  'partner',
]) {
  @IsNotEmpty()
  @IsMongoId()
  partnerId!: string;
}
