import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';

export class PalAppListVoiceQuery extends OmitType(QueryDto, ['_sort']) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;
}
