import {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import {
  DeviceLogSource as PalAppDeviceLogSource,
  DeviceLogType as PalAppDeviceLogType,
} from "@repo/shared-module/device-log/entities/enums";
import { VirtualDeviceLogBaseDoc } from "@repo/shared-module/device-log/entities/virtual-device-log-base.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty } from "class-validator";

import { MongoEntity } from "src/mongo";

export { PalAppDeviceLogSource, PalAppDeviceLogType };

export class PalAppPointBalanceChangeDoc extends OmitType(
  VirtualDeviceLogBaseDoc,
  ["chatTopicId", "userFigurineTokenId"] as const,
) {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(PalAppDeviceLogSource)
  @ApiProperty({
    enum: PalAppDeviceLogSource,
    enumName: "PalAppDeviceLogSource",
  })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(PalAppDeviceLogType)
  @ApiProperty({
    enum: PalAppDeviceLogType,
    enumName: "PalAppDeviceLogType",
  })
  type: DeviceLogType;
}

export class PalAppPointBalanceChange extends IntersectionType(
  PalAppPointBalanceChangeDoc,
  MongoEntity,
) {
  static transToInstance(deviceLog: DeviceLog) {
    if (!deviceLog) return null;
    const palAppVirtualDeviceLog = new PalAppPointBalanceChange();
    palAppVirtualDeviceLog.id = deviceLog.id;
    palAppVirtualDeviceLog.source = deviceLog.source;
    palAppVirtualDeviceLog.type = deviceLog.type;
    if (deviceLog.virtualDeviceIds?.length) {
      palAppVirtualDeviceLog.virtualDeviceId = deviceLog.virtualDeviceIds[0];
    }
    if (deviceLog.gearIds?.length) {
      palAppVirtualDeviceLog.gearId = deviceLog.gearIds[0];
    }
    if (deviceLog.characterIds?.length) {
      palAppVirtualDeviceLog.characterId = deviceLog.characterIds[0];
    }
    if (deviceLog.achievementIds?.length) {
      palAppVirtualDeviceLog.achievementId = deviceLog.achievementIds[0];
    }
    palAppVirtualDeviceLog.payload = deviceLog.payload;
    palAppVirtualDeviceLog.createAt = deviceLog.createAt;
    palAppVirtualDeviceLog.updateAt = deviceLog.updateAt;
    return removeUndefinedProperties(palAppVirtualDeviceLog);
  }
}
