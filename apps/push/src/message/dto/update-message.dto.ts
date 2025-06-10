import { ApiProperty, OmitType, PartialType } from "@nestjs/swagger";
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

// 自定义验证器：验证签名是否在项目供应商中存在（假验证，永远返回true）
function IsValidSignature(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidSignature',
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
              continue;
            }

            // 如果有signature字段，验证是否在项目供应商中存在
            if (config.signature) {
              // TODO: 实际验证逻辑 - 检查signature是否在项目供应商中存在
              // 目前永远返回true（假验证）
              // const dto = args.object as any;
              // const projectId = dto.projectId;
              // const signature = config.signature;
              // 查询项目供应商中是否存在该signature
              
              // 假验证：永远返回true
              return true;
            }
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          return 'signature必须在该项目的供应商中存在';
        },
      },
    });
  };
}

// 自定义验证器：验证时间字段
function IsValidDatetime(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isValidDatetime',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value) {
            return true; // 可选字段，没有值时通过验证
          }

          const now = new Date();
          // 如果有值，必须大于当前时间
          if (new Date(value) <= now) {
            return false;
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property}必须大于当前时间`;
        },
      },
    });
  };
}

// 自定义验证器：验证过期时间必须大于计划时间
function IsExpiresAtValid(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'isExpiresAtValid',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          if (!value) {
            return true; // 必填字段的空值检查由其他验证器处理
          }

          const dto = args.object as any;
          const expiresAt = new Date(value);
          const scheduledAt = dto.scheduledAt ? new Date(dto.scheduledAt) : null;

          // 如果有计划时间，过期时间必须大于计划时间
          if (scheduledAt && expiresAt <= scheduledAt) {
            return false;
          }

          return true;
        },
        defaultMessage(args: ValidationArguments) {
          return 'expiresAt必须大于scheduledAt';
        },
      },
    });
  };
}

export class UpdateMessageDto {
  /**
   * 项目ID（可选，如果要更换项目）
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ 
    description: "项目ID", 
    required: false 
  })
  projectId?: string;

  /**
   * 消息标题
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ 
    description: "消息标题", 
    required: false 
  })
  title?: string;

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
   * 收件人id集合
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
  @IsValidSignature({
    message: 'signature必须在该项目的供应商中存在'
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
  @IsValidDatetime({ message: 'expiresAt必须大于当前时间' })
  @IsExpiresAtValid({ message: 'expiresAt必须大于scheduledAt' })
  @ApiProperty({ description: "消息过期时间" })
  expiresAt!: Date;

  /**
   * 计划发送时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @IsValidDatetime({ message: 'scheduledAt必须大于当前时间' })
  @ApiProperty({ 
    description: "计划发送时间，为空则立即发送", 
    required: false 
  })
  scheduledAt?: Date;

  /**
   * 是否发送状态
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ description: "是否发送状态，为true时发送消息，修改消息状态为PENDING；为false时修改消息状态为DRAFT，不发送消息" })
  publish!: boolean;
} 