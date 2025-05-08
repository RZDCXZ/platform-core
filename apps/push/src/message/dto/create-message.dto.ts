import { OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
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
  SMSContentLanguageItemDoc,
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

export class CreateSMSContentLanguageItem extends OmitType(
  SMSContentLanguageItemDoc,
  ["template"],
) {
  /**
   * 短信模板ID
   */
  @IsNotEmpty()
  @IsMongoId()
  templateId!: string;
}

export class CreateSMSContentDto {
  /**
   * 渠道 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  channelId!: string;

  @IsNotEmpty()
  @Type(() => CreateSMSContentLanguageItem)
  @ValidateNested({ each: true })
  languageItems!: CreateSMSContentLanguageItem[];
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
  @Type(() => CreateAppPushContentDto)
  @ValidateNested()
  appPush?: CreateAppPushContentDto;

  @IsOptional()
  @Type(() => CreateInboxContentDto)
  @ValidateNested()
  inbox?: CreateInboxContentDto;

  @IsOptional()
  @Type(() => CreateSMSContentDto)
  @ValidateNested()
  sms?: CreateSMSContentDto;

  @IsOptional()
  @Type(() => CreateEmailContentDto)
  @ValidateNested()
  email?: CreateEmailContentDto;
}

export class CreateMessageDto extends OmitType(MessageDoc, [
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
   * 发布消息
   */
  @IsOptional()
  @IsBoolean()
  publish?: boolean;

  /**
   * 渠道特定内容
   */
  @IsOptional()
  @Type(() => CreateMessageContentDto)
  @ValidateNested()
  contents?: CreateMessageContentDto;
}
