import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsBoolean, IsMongoId, IsNotEmpty } from "class-validator";

import { MessageDoc } from "../entities/message.entity";

export class CreateMessageDto extends OmitType(MessageDoc, [
  "project",
  "statusSummary",
  "messageStatus",
  "jobId",
  "updateBy",
  "deleteAt",
  "deleteBy",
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
   * 是否发送状态，为 true 时发送消息，修改消息状态为 PENDING，为false时修改消息状态为 DRAFT，不发送消息
   */
  @IsNotEmpty()
  @IsBoolean()
  @ApiProperty({ description: "是否发送状态" })
  publish!: boolean;
}
