import { Device } from "@haivivi/push-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { DevicePlatform , UserDeviceBaseDoc } from "@repo/shared-module/user-device/entities/user-device.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import {
  IsEnum,
  IsNotEmpty,
  IsString,
} from "class-validator";

import { MongoEntity } from "src/mongo";

export { DevicePlatform };

export class PalAppUserDeviceDoc extends UserDeviceBaseDoc {
  /**
   * 项目Key
   */
  @IsNotEmpty()
  @IsString()
  projectKey: string;

  /**
   * 提供商Key
   */
  @IsNotEmpty()
  @IsString()
  providerKey: string;

  /**
   * 设备平台
   */
  @IsNotEmpty()
  @IsEnum(DevicePlatform)
  @ApiProperty({
    enum: DevicePlatform,
    enumName: "DevicePlatform",
  })
  devicePlatform!: DevicePlatform;
}

export class PalAppUserDevice extends IntersectionType(
  PalAppUserDeviceDoc,
  MongoEntity,
) {
  static transToInstance(data: Device): PalAppUserDevice {
    if (!data) return null;

    const entity = new PalAppUserDevice();
    entity.id = data.id;
    entity.projectKey = data.project?.key;
    entity.providerKey = data.provider?.key;
    entity.deviceToken = data.deviceToken;
    entity.devicePlatform = data.devicePlatform as DevicePlatform;
    entity.deviceModel = data.deviceModel;
    entity.lastActiveTime = data.lastActiveTime;
    entity.createAt = data.createAt;
    entity.updateAt = data.updateAt;

    return removeUndefinedProperties(entity);
  }
}
