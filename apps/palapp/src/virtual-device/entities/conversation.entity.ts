import { DeviceLog } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/helpers";
import {
  IsEnum,
  IsJSON,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from "class-validator";

import { MongoEntity } from "src/mongo";

export enum PalAppConversationSource {
  /**
   * 用户
   */
  USER = "User",
  /**
   * AIOT
   */
  AIOT = "AIOT",
  /**
   * 系统
   */
  SYSTEM = "system",
}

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

export class PalAppConversationDoc {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(PalAppConversationSource)
  @ApiProperty({
    enum: PalAppConversationSource,
    enumName: "PalAppConversationSource",
  })
  source: PalAppConversationSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(PalAppConversationType)
  @ApiProperty({
    enum: PalAppConversationType,
    enumName: "PalAppConversationType",
  })
  type: PalAppConversationType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  userId: string;

  /**
   * 用户ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  userIds?: string[];

  /**
   * 虚拟设备 ID 数组数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  virtualDeviceIds?: string[];

  /**
   * 设备 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  gearIds?: string[];

  /**
   * 角色 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  characterIds?: string[];

  /**
   * 聊天主题 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  chatTopicIds?: string[];

  /**
   * 报告 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  reportIds?: string[];

  /**
   * 成就 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  achievementIds?: string[];

  /**
   * 成就类别 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  achievementTypeIds?: string[];

  /**
   * 成就进度 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  achievementProgressIds?: string[];

  /**
   * 日志详情
   */
  @IsOptional()
  @IsJSON()
  payload?: string;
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
    palAppConversation.reportIds = deviceLog.reportIds;
    palAppConversation.source = PalAppConversationSource[deviceLog.source];
    palAppConversation.type = PalAppConversationType[deviceLog.type];
    palAppConversation.updateAt = deviceLog.updateAt;
    palAppConversation.updateBy = deviceLog.updateBy;
    palAppConversation.userId = deviceLog.userId;
    palAppConversation.userIds = deviceLog.userIds;
    palAppConversation.virtualDeviceIds = deviceLog.virtualDeviceIds;
    return removeUndefinedProperties(palAppConversation);
  }
}
