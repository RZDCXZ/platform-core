import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  DeviceLogType as PalAppUFTLogType,
} from "@repo/shared-module/device-log/entities/enums";
import { VirtualDeviceLogBaseDoc } from "@repo/shared-module/device-log/entities/virtual-device-log-base.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty } from "class-validator";

import { MongoEntity } from "src/mongo";

export { PalAppUFTLogType };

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
  SYSTEM = "SYSTEM",
}

export class PalAppUFTLogDoc extends VirtualDeviceLogBaseDoc {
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
