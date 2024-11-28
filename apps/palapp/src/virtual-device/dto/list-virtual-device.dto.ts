import {
  ApiProperty,
  IntersectionType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { getSortParams } from 'src/lib/sort';

import { PalAppVirtualDeviceDoc } from '../entities/virtual-device.entity';

import { PalAppUpdateVirtualDeviceDto } from './update-virtual-device.dto';

const sortParams = getSortParams(PalAppVirtualDeviceDoc);
export class PalAppListVirtualDeviceQuery extends IntersectionType(
  PickType(PalAppUpdateVirtualDeviceDto, [
    'presetPromptIds',
    'characterId',
  ] as const),
  PartialType(
    PickType(PalAppVirtualDeviceDoc, ['gearId', 'deviceSn', 'uid'] as const),
  ),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
