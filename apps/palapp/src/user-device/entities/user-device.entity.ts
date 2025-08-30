import { Device } from "@haivivi/push-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsOptional,
  IsDate,
} from "class-validator";

import { MongoEntity } from "src/mongo";

export enum DevicePlatform {
  iOS = "iOS",
  Android = "Android",
  HarmonyOS = "HarmonyOS",
}

export class PalAppUserDeviceDoc {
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
   * 设备Token
   */
  @IsNotEmpty()
  @IsString()
  deviceToken: string;

  /**
   * 设备平台
   */
  @IsNotEmpty()
  @IsEnum(DevicePlatform)
  @ApiProperty({
    enum: DevicePlatform,
    enumName: "DevicePlatform",
  })
  platform: DevicePlatform;

  /**
   * 设备型号
   */
  @IsOptional()
  @IsString()
  deviceModel?: string;

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastActiveTime?: Date;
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
    entity.platform = data.platform as DevicePlatform;
    entity.deviceModel = data.deviceModel;
    entity.lastActiveTime = data.lastActiveTime;
    entity.createAt = data.createAt;
    entity.updateAt = data.updateAt;

    return removeUndefinedProperties(entity);
  }
}
