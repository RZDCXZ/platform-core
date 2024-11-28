import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { ArtAssetDoc } from '../entities/art-asset.entity';

export class CreateArtAssetDto extends OmitType(ArtAssetDoc, ['labels']) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
