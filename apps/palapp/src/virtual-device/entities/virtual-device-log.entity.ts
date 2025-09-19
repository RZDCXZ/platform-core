import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import {
  DeviceLogSource as PalAppVirtualDeviceLogSource,
  DeviceLogType as PalAppVirtualDeviceLogType,
} from "@repo/shared-module/device-log/entities/enums";
import { VirtualDeviceLogBaseDoc } from "@repo/shared-module/device-log/entities/virtual-device-log-base.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty } from "class-validator";

import { MongoEntity } from "src/mongo";

export { PalAppVirtualDeviceLogSource, PalAppVirtualDeviceLogType };

export class PalAppVirtualDeviceLogDoc extends OmitType(
  VirtualDeviceLogBaseDoc,
  ["userFigurineTokenId"] as const,
) {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(PalAppVirtualDeviceLogSource)
  @ApiProperty({
    enum: PalAppVirtualDeviceLogSource,
    enumName: "PalAppVirtualDeviceLogSource",
  })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(PalAppVirtualDeviceLogType)
  @ApiProperty({
    enum: PalAppVirtualDeviceLogType,
    enumName: "PalAppVirtualDeviceLogType",
  })
  type: DeviceLogType;
}

export class PalAppVirtualDeviceLog extends IntersectionType(
  PalAppVirtualDeviceLogDoc,
  MongoEntity,
) {
  static transToInstance(virtualDeviceId: string, deviceLog: DeviceLog) {
    if (!deviceLog) return null;
    const palAppVirtualDeviceLog = new PalAppVirtualDeviceLog();
    palAppVirtualDeviceLog.id = deviceLog.id;
    palAppVirtualDeviceLog.source = deviceLog.source;
    palAppVirtualDeviceLog.type = deviceLog.type;
    palAppVirtualDeviceLog.virtualDeviceId = virtualDeviceId;
    if (deviceLog.gearIds?.length) {
      palAppVirtualDeviceLog.gearId = deviceLog.gearIds[0];
    }
    if (deviceLog.characterIds?.length) {
      palAppVirtualDeviceLog.characterId = deviceLog.characterIds[0];
    }
    if (deviceLog.achievementIds?.length) {
      palAppVirtualDeviceLog.achievementId = deviceLog.achievementIds[0];
    }
    if (deviceLog.chatTopicIds?.length) {
      palAppVirtualDeviceLog.chatTopicId = deviceLog.chatTopicIds[0];
    }
    palAppVirtualDeviceLog.payload = deviceLog.payload;
    palAppVirtualDeviceLog.createAt = deviceLog.createAt;
    palAppVirtualDeviceLog.updateAt = deviceLog.updateAt;
    return removeUndefinedProperties(palAppVirtualDeviceLog);
  }
}
