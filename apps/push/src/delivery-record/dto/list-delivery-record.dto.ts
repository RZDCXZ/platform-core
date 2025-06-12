import { ApiProperty } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";

import { DeliveryRecordStatus } from "../entities/delivery-record.entity";

export class ListDeliveryRecordQuery extends QueryDto {
  /**
   * Project ID (mapped to 'project' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "project" })
  @ApiProperty({ name: "project" })
  projectId?: string;

  /**
   * Message ID (mapped to 'message' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "message" })
  @ApiProperty({ name: "message" })
  messageId?: string;

  /**
   * Recipient ID (mapped to 'recipient' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "recipient" })
  @ApiProperty({ name: "recipient" })
  recipientId?: string;

  /**
   * Provider ID (mapped to 'provider' in API)
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "provider" })
  @ApiProperty({ name: "provider" })
  providerId?: string;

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
   * Delivery record status array
   */
  @IsOptional()
  @IsArray()
  @IsEnum(DeliveryRecordStatus, { each: true })
  @Type(() => String)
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
}
