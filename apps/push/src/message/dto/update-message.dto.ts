import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsBoolean, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { MessageDoc } from "../entities/message.entity";

export class UpdateMessageDto extends PickType(MessageDoc, [
  "tags",
  "recipient",
  "expiresAt",
  "scheduledAt",
  "title",
  "updateBy",
  "channelConfig",
]) {
  /**
   * 项目ID
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project?: string;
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
