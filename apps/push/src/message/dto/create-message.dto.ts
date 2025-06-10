import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from "class-validator";

import { MessageChannelConfig, MessageDoc, ChannelType } from "../entities/message.entity";

// 自定义验证器：验证渠道配置
function IsValidChannelConfig(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidChannelConfig',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!Array.isArray(value)) {
            return false;
          }

          for (const config of value) {
            if (!config || typeof config !== 'object') {
              return false;
            }

            const { channelType } = config;

            switch (channelType) {
              case ChannelType.SMS:
              case ChannelType.MKTSMS:
                // SMS和MKTSMS渠道需要smsTemplateId和signature
                if (!config.smsTemplateId || !config.signature) {
                  return false;
                }
                break;

              case ChannelType.EMAIL:
              case ChannelType.MKTEMAIL:
                // EMAIL和MKTEMAIL渠道需要emailType和content
                if (!config.emailType || !config.content) {
                  return false;
                }
                break;

              default:
                // 未知的渠道类型
                return false;
            }
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          return '渠道配置验证失败：SMS/MKTSMS渠道需要smsTemplateId和signature；EMAIL/MKTEMAIL渠道需要emailType和content';
        },
      },
    });
  };
}

export class CreateMessageDto extends OmitType(MessageDoc, [
  "project",
  "statusSummary",
  "messageStatus",
  "jobId",
  "createBy",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @ApiProperty({ description: "项目ID" })
  projectId!: string;

  /**
   * 消息标题
   */
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: "消息标题" })
  title!: string;

  /**
   * 标签
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({ 
    description: "标签", 
    type: [String], 
    required: false 
  })
  tags?: string[];

  /**
   * 收件人id集合，为空时给项目下所有的收件人发送消息
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({ 
    description: "收件人id集合，为空时给项目下所有的收件人发送消息", 
    type: [String], 
    required: false 
  })
  recipient?: string[];

  /**
   * 渠道信息配置
   */
  @IsNotEmpty()
  @IsArray()
  @IsValidChannelConfig({
    message: '渠道配置验证失败：SMS/MKTSMS渠道需要smsTemplateId和signature；EMAIL/MKTEMAIL渠道需要emailType和content'
  })
  @ApiProperty({ 
    description: "渠道信息配置",
    type: [MessageChannelConfig]
  })
  channelConfig!: any[];

  /**
   * 消息过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ description: "消息过期时间" })
  expiresAt!: Date;

  /**
   * 计划发送时间，为空则立即发送
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ 
    description: "计划发送时间，为空则立即发送", 
    required: false 
  })
  scheduledAt?: Date;

  /**
   * 是否发送状态，为 true 时发送消息，修改消息状态为 PENDING，为false时修改消息状态为 DRAFT，不发送消息
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ description: "是否发送状态" })
  publish!: boolean;
} 