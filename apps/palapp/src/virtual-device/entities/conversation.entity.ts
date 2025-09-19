import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, PickType } from "@nestjs/swagger";
import { DeviceLogBaseDoc } from "@repo/shared-module/device-log/entities/device-log.entity";
import { DeviceLogSource as PalAppConversationSource } from "@repo/shared-module/device-log/entities/enums";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import {
  IsEnum,
  IsNotEmpty,
} from "class-validator";

import { MongoEntity } from "src/mongo";

export { PalAppConversationSource };

export enum PalAppConversationType {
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

export class PalAppConversationDoc extends PickType(DeviceLogBaseDoc, [
  "userId",
  "userIds",
  "virtualDeviceIds",
  "gearIds",
  "characterIds",
  "chatTopicIds",
  "achievementIds",
  "achievementTypeIds",
  "achievementProgressIds",
  "payload",
] as const) {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(PalAppConversationSource)
  @ApiProperty({
    enum: PalAppConversationSource,
    enumName: "PalAppConversationSource",
  })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(PalAppConversationType)
  @ApiProperty({
    enum: PalAppConversationType,
    enumName: "PalAppConversationType",
  })
  type: DeviceLogType;
}

export class PalAppConversation extends IntersectionType(
  PalAppConversationDoc,
  MongoEntity,
) {
  static transToInstance(deviceLog: DeviceLog) {
    if (!deviceLog) return null;
    const palAppConversation = new PalAppConversation();
    palAppConversation.achievementIds = deviceLog.achievementIds;
    palAppConversation.achievementProgressIds =
      deviceLog.achievementProgressIds;
    palAppConversation.achievementTypeIds = deviceLog.achievementTypeIds;
    palAppConversation.characterIds = deviceLog.characterIds;
    palAppConversation.chatTopicIds = deviceLog.chatTopicIds;
    palAppConversation.createAt = deviceLog.createAt;
    palAppConversation.createBy = deviceLog.createBy;
    palAppConversation.gearIds = deviceLog.gearIds;
    palAppConversation.id = deviceLog.id;
    palAppConversation.payload = deviceLog.payload;
    palAppConversation.source = deviceLog.source;
    palAppConversation.type = deviceLog.type;
    palAppConversation.updateAt = deviceLog.updateAt;
    palAppConversation.updateBy = deviceLog.updateBy;
    palAppConversation.userId = deviceLog.userId;
    palAppConversation.userIds = deviceLog.userIds;
    palAppConversation.virtualDeviceIds = deviceLog.virtualDeviceIds;
    return removeUndefinedProperties(palAppConversation);
  }
}
