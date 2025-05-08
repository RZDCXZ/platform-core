import { Prop } from "@nestjs/mongoose";
import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";

import { CreateDeviceLogDto } from "src/device-log/dto/create-device-log.dto";

export enum ConversationType {
  /**
   * 输入消息
   */
  AIOT_INPUT_MESSAGE = "AIOT_INPUT_MESSAGE",
  /**
   * 输出消息
   */
  AITO_OUTPUT_MESSAGE = "AITO_OUTPUT_MESSAGE",
  /**
   * 输入指令
   */
  AITO_INPUT_COMMAND = "AITO_INPUT_COMMAND",
  /**
   * 输出指令
   */
  AITO_OUTPUT_COMMAND = "AITO_OUTPUT_COMMAND",
}

export class CreateConversationDto extends OmitType(CreateDeviceLogDto, [
  "source",
  "type",
]) {
  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(ConversationType)
  @ApiProperty({
    enum: ConversationType,
    enumName: "ConversationType",
  })
  @Prop()
  type: ConversationType;
}
