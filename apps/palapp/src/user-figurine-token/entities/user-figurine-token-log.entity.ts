import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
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

export enum PalAppUFTLogSource {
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

export const PalAppUFTLogType: { [K in DeviceLogType]: K } = {
  VD_BINDING_CHANGED: "VD_BINDING_CHANGED",
  VD_UPDATED: "VD_UPDATED",
  VD_INVITATION: "VD_INVITATION",
  VD_CREATED: "VD_CREATED",
  VD_DELETED: "VD_DELETED",
  VD_REPORT_CREATED: "VD_REPORT_CREATED",
  VD_MIT_UPDATED: "VD_MIT_UPDATED",
  VD_JT_UPDATED: "VD_JT_UPDATED",
  VD_ACHIEVEMENT_UPDATED: "VD_ACHIEVEMENT_UPDATED",
  AIOT_INPUT_MESSAGE: "AIOT_INPUT_MESSAGE",
  AITO_OUTPUT_MESSAGE: "AITO_OUTPUT_MESSAGE",
  AITO_INPUT_COMMAND: "AITO_INPUT_COMMAND",
  AITO_OUTPUT_COMMAND: "AITO_OUTPUT_COMMAND",
  USER_POINT_ADDED: "USER_POINT_ADDED",
  USER_POINT_SUBTRACTED: "USER_POINT_SUBTRACTED",
  VD_EPITHET_UPDATED: "VD_EPITHET_UPDATED",
  UFT_OWNERSHIP_CHANED: "UFT_OWNERSHIP_CHANED",
};

export class PalAppUFTLogDoc {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(PalAppUFTLogSource)
  @ApiProperty({
    enum: PalAppUFTLogSource,
    enumName: "PalAppUFTLogSource",
  })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(PalAppUFTLogType)
  @ApiProperty({
    enum: PalAppUFTLogType,
    enumName: "PalAppDeviceLogType",
  })
  type: DeviceLogType;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;

  /**
   * 设备 ID
   */
  @IsOptional()
  @IsMongoId()
  gearId?: string;

  /**
   * 角色 ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  /**
   * 聊天主题 ID
   */
  @IsOptional()
  @IsMongoId()
  chatTopicId?: string;

  /**
   * 报告 ID
   */
  @IsOptional()
  @IsMongoId()
  reportId?: string;

  /**
   * 成就 ID
   */
  @IsOptional()
  @IsMongoId()
  achievementId?: string;

  /**
   * UFT ID
   */
  @IsOptional()
  @IsMongoId()
  userFigurineTokenId?: string;

  /**
   * 日志详情
   */
  @IsOptional()
  @IsJSON()
  payload?: string;
}

export class PalAppUFTLog extends IntersectionType(
  PalAppUFTLogDoc,
  MongoEntity,
) {
  static transToInstance(uftId: string, deviceLog: DeviceLog) {
    if (!deviceLog) return null;
    const palAppUFTLog = new PalAppUFTLog();
    palAppUFTLog.id = deviceLog.id;
    palAppUFTLog.source = deviceLog.source;
    palAppUFTLog.type = deviceLog.type;
    palAppUFTLog.userFigurineTokenId = uftId;
    if (deviceLog.virtualDeviceIds?.length) {
      palAppUFTLog.virtualDeviceId = deviceLog.virtualDeviceIds[0];
    }
    if (deviceLog.gearIds?.length) {
      palAppUFTLog.gearId = deviceLog.gearIds[0];
    }
    if (deviceLog.characterIds?.length) {
      palAppUFTLog.characterId = deviceLog.characterIds[0];
    }
    if (deviceLog.reportIds?.length) {
      palAppUFTLog.reportId = deviceLog.reportIds[0];
    }
    if (deviceLog.achievementIds?.length) {
      palAppUFTLog.achievementId = deviceLog.achievementIds[0];
    }
    if (deviceLog.chatTopicIds?.length) {
      palAppUFTLog.chatTopicId = deviceLog.chatTopicIds[0];
    }
    palAppUFTLog.payload = deviceLog.payload;
    palAppUFTLog.createAt = deviceLog.createAt;
    palAppUFTLog.updateAt = deviceLog.updateAt;
    return removeUndefinedProperties(palAppUFTLog);
  }
}
