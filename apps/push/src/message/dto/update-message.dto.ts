import { ApiProperty, PickType } from "@nestjs/swagger";
import {
  IsArray,
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from "class-validator";
import { SchemaTypes } from "mongoose";

import { MessageChannelConfig, MessageDoc } from "../entities/message.entity";

export class UpdateMessageDto extends PickType(MessageDoc, [
  "tags",
  "recipient",
  "expiresAt",
  "scheduledAt",
  "title",
  "updateBy",
]) {
  /**
   * 项目ID（可选，如果要更换项目）
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    description: "项目ID",
    required: false,
  })
  projectId?: string;

  /**
   * 渠道信息配置
   */
  @IsNotEmpty()
  @IsArray()
  @ApiProperty({
    description: "渠道信息配置",
    type: [SchemaTypes.Mixed],
  })
  channelConfig!: MessageChannelConfig[];
  /**
   * 是否发送状态
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({
    description:
      "是否发送状态，为true时发送消息，修改消息状态为PENDING；为false时修改消息状态为DRAFT，不发送消息",
  })
  publish!: boolean;
}
