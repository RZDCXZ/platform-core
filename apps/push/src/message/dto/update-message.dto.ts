import {
  PartialType,
  PickType,
  IntersectionType,
  OmitType,
  ApiPropertyOptional,
} from "@nestjs/swagger";
import { IsAfterDate } from "@repo/shared-module/common/validate";
import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsOptional, ValidateIf } from "class-validator";

import { CreateMessageDto } from "./create-message.dto";

export class UpdateMessageDto extends IntersectionType(
  PickType(CreateMessageDto, ["channelConfig", "publish"] as const),
  PartialType(
    OmitType(CreateMessageDto, [
      "channelConfig",
      "expiresAt",
      "publish",
      "scheduledAt",
    ]),
  ),
) {
  /**
   * 消息过期时间
   */
  @ApiPropertyOptional({
    type: Date,
    nullable: true,
    description: "消息过期时间",
  })
  @ValidateIf((o) => o.publish === true)
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @IsAfterDate()
  @IsAfterDate("scheduledAt")
  expiresAt?: Date | null;

  /**
   * 计划发送时间，为空则立即发送
   */

  @ApiPropertyOptional({
    type: Date,
    nullable: true,
    description: "计划发送时间，为空则立即发送",
  })
  @ValidateIf((o, value) => o.publish === true && value !== null)
  @IsOptional()
  @IsDate()
  @IsAfterDate()
  @Type(() => Date)
  @IsAfterDate()
  scheduledAt?: Date | null;
}
