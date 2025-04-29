import { OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsNotEmpty,
  IsMongoId,
  IsOptional,
  ValidateNested,
} from "class-validator";

import {
  DeliveryRecordAppPushContentDoc,
  DeliveryRecordDoc,
  DeliveryRecordEmailContentDoc,
  DeliveryRecordInboxContentDoc,
  DeliveryRecordSMSContentDoc,
} from "../entities/delivery-record.entity";

export class CreateDeliveryRecordAppPushContentDto extends OmitType(
  DeliveryRecordAppPushContentDoc,
  ["channel"],
) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateDeliveryRecordInboxContentDto extends OmitType(
  DeliveryRecordInboxContentDoc,
  ["channel"],
) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateDeliveryRecordSMSContentDto extends OmitType(
  DeliveryRecordSMSContentDoc,
  ["channel"],
) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateDeliveryRecordEmailContentDto extends OmitType(
  DeliveryRecordEmailContentDoc,
  ["channel"],
) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateDeliveryRecordContentDto {
  @IsOptional()
  @Type(() => CreateDeliveryRecordAppPushContentDto)
  @ValidateNested()
  appPush?: CreateDeliveryRecordAppPushContentDto;

  @IsOptional()
  @Type(() => CreateDeliveryRecordInboxContentDto)
  @ValidateNested()
  inbox?: CreateDeliveryRecordInboxContentDto;

  @IsOptional()
  @Type(() => CreateDeliveryRecordSMSContentDto)
  @ValidateNested()
  sms?: CreateDeliveryRecordSMSContentDto;

  @IsOptional()
  @Type(() => CreateDeliveryRecordEmailContentDto)
  @ValidateNested()
  email?: CreateDeliveryRecordEmailContentDto;
}

export class CreateDeliveryRecordDto extends OmitType(DeliveryRecordDoc, [
  "project",
  "contents",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;

  /**
   * 渠道特定内容
   */
  @IsOptional()
  @Type(() => CreateDeliveryRecordContentDto)
  @ValidateNested()
  contents?: CreateDeliveryRecordContentDto;
}
