import { OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  ValidateNested,
} from "class-validator";

import {
  AppPushContentDoc,
  EmailContentDoc,
  InboxContentDoc,
  MessageDoc,
  SMSContentDoc,
} from "../entities/message.entity";

export class CreateAppPushContentDto extends OmitType(AppPushContentDoc, [
  "channel",
]) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateInboxContentDto extends OmitType(InboxContentDoc, [
  "channel",
]) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateSMSContentDto extends OmitType(SMSContentDoc, ["channel"]) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateEmailContentDto extends OmitType(EmailContentDoc, [
  "channel",
]) {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;
}

export class CreateMessageContentDto {
  @IsOptional()
  @IsArray()
  appPush?: CreateAppPushContentDto[];

  @IsOptional()
  @IsArray()
  inbox?: CreateInboxContentDto[];

  @IsOptional()
  @IsArray()
  sms?: CreateSMSContentDto[];

  @IsOptional()
  @IsArray()
  email?: CreateEmailContentDto[];
}

export class CreateMessageDto extends OmitType(MessageDoc, [
  "contents",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 渠道特定内容
   */
  @IsOptional()
  @Type(() => CreateMessageContentDto)
  @ValidateNested()
  contents?: CreateMessageContentDto;
}
