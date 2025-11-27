import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBooleanString, IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDtoWithSoftDelete } from "src/common";
import { GiftCardDoc } from "src/gift-card/entities/gift-card.entity";
import { getSortParams } from "src/lib/sort";

import { UpdateGiftCardDto } from "./update-gift-card.dto";

const sortParams = getSortParams(GiftCardDoc);
export class ListGiftCardQuery extends IntersectionType(
  OmitType(UpdateGiftCardDto, [
    "expireAt",
    "deviceMfrId",
    "deviceSellerId",
    "isActive",
  ] as const),
  PickType(GiftCardDoc, ["uid", "genRecordId", "userScope"] as const),
  OmitType(QueryDtoWithSoftDelete, ["_sort"]),
) {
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
   * 按 deviceMfrId 筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  deviceMfrId?: string[];

  /**
   * 按 deviceSellerId 筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  deviceSellerId?: string[];

  /**
   * 启用状态
   */
  @IsOptional()
  @IsBooleanString()
  @ApiProperty({
    type: Boolean,
    description: "是否启用",
    required: true,
    default: true,
  })
  isActive?: boolean;
}
