import { ApiProperty, ApiPropertyOptional, OmitType } from "@nestjs/swagger";
import { Expose, Transform, Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { ChannelType } from "../../message/entities/message.entity";
import {
  DeliveryRecordDoc,
  DeliveryRecordStatus,
} from "../entities/delivery-record.entity";

const sortParams = getSortParams(DeliveryRecordDoc);

export class ListDeliveryRecordQuery extends OmitType(QueryDto, ["_sort"]) {
  /**
   * Project ID (mapped to 'project' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project?: string;

  /**
   * Message ID (mapped to 'message' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "messageId" })
  @ApiProperty({ name: "messageId" })
  message?: string;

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

  /**
   * Recipient ID (mapped to 'recipient' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "recipientId" })
  @ApiProperty({ name: "recipientId" })
  recipient?: string;

  /**
   * Provider ID (mapped to 'provider' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "providerId" })
  @ApiProperty({ name: "providerId" })
  provider?: string;

  /**
   * User ID
   */
  @IsOptional()
  @IsString()
  userId?: string;

  /**
   * Provider message ID
   */
  @IsOptional()
  @IsString()
  providerMsgId?: string;

  /**
   * Delivery record status
   */
  @IsOptional()
  @IsArray()
  @IsEnum(DeliveryRecordStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "Delivery record status filter, supports multiple values. Format: status[]=PENDING&status[]=DELIVERED or status=PENDING",
    enum: DeliveryRecordStatus,
    isArray: true,
    example: ["PENDING", "DELIVERED"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  status?: DeliveryRecordStatus[];

  // Send time range queries
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_gt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_gte"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_lt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "sendAt_lte"?: Date;

  // Delivered time range queries
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_gt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_gte"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_lt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deliveredAt_lte"?: Date;

  // Read time range queries
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_gt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_gte"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_lt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "readAt_lte"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_gt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_gte"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_lt"?: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "retryAt_lte"?: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  @IsOptional()
  @IsString()
  "title_like"?: string;

  @IsOptional()
  @IsString({ each: true })
  tags?: string[];
}
