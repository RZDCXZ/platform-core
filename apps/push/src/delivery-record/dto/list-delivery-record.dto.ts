import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { DeliveryStatus } from "../entities/delivery-record.entity";

import { UpdateDeliveryRecordDto } from "./update-delivery-record.dto";

const sortParams = getSortParams({});

export class ListDeliveryRecordQuery extends IntersectionType(
  PickType(UpdateDeliveryRecordDto, [
    "projectId",
    "messageId",
    "userId",
    "recipientId",
    "channel",
    "language",
    "providerId",
    "deviceId",
    "platform",
    "retryCount",
    "sendAt",
    "deliveredAt",
    "readAt",
    "retryAt",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(DeliveryStatus, { each: true })
  @ApiProperty({
    enum: DeliveryStatus,
    enumName: "DeliveryStatus",
    isArray: true,
  })
  status?: DeliveryStatus[];

  /**
   * 发送时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_gt"?: Date;

  /**
   * 发送时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_gte"?: Date;

  /**
   * 发送时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_lt"?: Date;

  /**
   * 发送时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_lte"?: Date;

  /**
   * 送达时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_gt"?: Date;

  /**
   * 送达时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_gte"?: Date;

  /**
   * 送达时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_lt"?: Date;

  /**
   * 送达时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_lte"?: Date;

  /**
   * 阅读时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_gt"?: Date;

  /**
   * 阅读时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_gte"?: Date;

  /**
   * 阅读时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_lt"?: Date;

  /**
   * 阅读时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_lte"?: Date;

  /**
   * 重试时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_gt"?: Date;

  /**
   * 重试时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_gte"?: Date;

  /**
   * 重试时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_lt"?: Date;

  /**
   * 重试时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_lte"?: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
