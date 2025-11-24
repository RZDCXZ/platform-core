import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDtoWithSoftDelete } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateDeviceGiftCardDto } from "./update-device-gift-card.dto";
import { DeviceGiftCardDoc } from "../entities/device-gift-card.entity";

const sortParams = getSortParams(DeviceGiftCardDoc);
export class ListDeviceGiftCardQuery extends IntersectionType(
  OmitType(UpdateDeviceGiftCardDto, ["expireAt"] as const),
  PickType(DeviceGiftCardDoc, [
    "uid",
    "sn",
    "genRecordId",
    "userScope",
  ] as const),
  OmitType(QueryDtoWithSoftDelete, ["_sort"]),
) {
  /**
   * 促销Id
   */
  @IsOptional()
  @IsMongoId()
  campaignId?: string;

  /**
   * 促销有效期 大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expireAt_gte?: Date;

  /**
   * 促销有效期 大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expireAt_gt?: Date;

  /**
   * 促销有效期 小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expireAt_lt?: Date;

  /**
   * 促销有效期 小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  expireAt_lte?: Date;

  /**
   * 使用时间 大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_gte?: Date;

  /**
   * 使用时间 大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_gt?: Date;

  /**
   * 使用时间 小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_lt?: Date;

  /**
   * 使用时间 小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt_lte?: Date;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;

  /**
   * 订单 ID
   */
  @IsOptional()
  @IsMongoId()
  orderId?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * sn是否存在
   */
  @IsOptional()
  @IsBooleanString()
  sn_exists?: boolean;
}
