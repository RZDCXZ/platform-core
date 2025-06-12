import { ApiProperty, OmitType, getSchemaPath } from "@nestjs/swagger";
import { Expose, Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import {
  EmailMsgChannelConfig,
  MessageChannelConfig,
  MessageDoc,
  MktEmailMsgChannelConfig,
  MktSmsMsgChannelConfig,
  SmsMsgChannelConfig,
} from "../entities/message.entity";

export class CreateMessageDto extends OmitType(MessageDoc, [
  "project",
  "statusSummary",
  "messageStatus",
  "jobId",
  "updateBy",
  "deleteAt",
  "deleteBy",
  "channelConfig",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project!: string;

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
    required: false,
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
    required: false,
  })
  recipient?: string[];

  /**
   * 消息渠道配置
   */
  @IsNotEmpty()
  @ApiProperty({
    type: "array",
    oneOf: [
      { $ref: getSchemaPath(SmsMsgChannelConfig) },
      { $ref: getSchemaPath(MktSmsMsgChannelConfig) },
      { $ref: getSchemaPath(EmailMsgChannelConfig) },
      { $ref: getSchemaPath(MktEmailMsgChannelConfig) },
    ],
  })
  channelConfig!: MessageChannelConfig[];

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
    required: false,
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
