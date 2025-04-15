import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { ChannelDoc } from '../entities/channel.entity';

export class CreateChannelDto extends OmitType(ChannelDoc, [
  'providers',
  'updateBy',
  'deleteAt',
  'deleteBy',
]) {
  /**
   * 提供商ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  providerIds?: string[];
}
