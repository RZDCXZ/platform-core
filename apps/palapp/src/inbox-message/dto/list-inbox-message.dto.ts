import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";

import { InboxStatus } from "../entities/inbox-message.entity";
export class InboxMessageQuery extends QueryDto {
  /**
   * 消息读取状态
   */
  @IsOptional()
  @IsEnum(InboxStatus)
  @ApiProperty({
    enum: InboxStatus,
    enumName: "InboxStatus",
  })
  status?: InboxStatus;

  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  language: string;
}

export class InboxMessageContentQuery {
  /**
   * 语言
   */
  @IsNotEmpty()
  @IsString()
  language: string;
}
