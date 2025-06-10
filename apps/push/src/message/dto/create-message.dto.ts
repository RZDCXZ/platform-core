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
} from "class-validator";

import { MessageChannelConfig, MessageDoc } from "../entities/message.entity";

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
   * 是否发送状态，为 true 时发送消息，修改消息状态为 PENDING，为false时修改消息状态为 DRAFT，不发送消息
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ description: "是否发送状态" })
  publish!: boolean;
} 