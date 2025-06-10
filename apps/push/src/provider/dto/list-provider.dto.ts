import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateProviderDto } from "./update-provider.dto";
import { ChannelType } from "../entities/channel-config/channel-config.entity";
import { ProviderStatus } from "../entities/provider.entity";

const sortParams = getSortParams({});

export class ListProviderQuery extends IntersectionType(
  PickType(UpdateProviderDto, ["project", "type", "code"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ProviderStatus)
  @ApiProperty({
    enum: ProviderStatus,
    enumName: "ProviderStatus",
  })
  status?: ProviderStatus;

  /**
   * 模板名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  /**
   * 渠道类型
   */
  @IsOptional()
  @IsEnum(ChannelType, { each: true })
  @ApiProperty({
    enum: ChannelType,
    enumName: "ChannelType",
    isArray: true,
  })
  channelType?: ChannelType[];
}
