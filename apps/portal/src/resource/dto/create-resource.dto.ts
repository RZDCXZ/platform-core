import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';

import { ResourceDoc } from '../entities/resource.entity';

export class CreateResourceDto extends OmitType(ResourceDoc, [
  'labels',
  'partner',
]) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];

  @IsNotEmpty()
  @IsMongoId()
  partnerId!: string;
}
