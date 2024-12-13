import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { AssetDoc } from '../entities/asset.entity';

export class CreateAssetDto extends OmitType(AssetDoc, ['labels']) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
