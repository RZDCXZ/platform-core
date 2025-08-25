import {
  Pod as TypeofPod,
  PodType as TypeofPodType,
  PodSetting as PodSettingType,
  DateTimeRange as DateTimeRangeType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { DateTimeRange as DateTimeRangeBase } from "@repo/shared-module/common/entities/datetime-range.entity";
import { PodType } from "@repo/shared-module/pod/entities/enums";
import { PodSetting as PodSettingBase } from "@repo/shared-module/pod/entities/pod-setting.entity";
import { PodBaseDoc } from "@repo/shared-module/pod/entities/pod.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsEnum, IsMongoId, IsNotEmpty, ValidateNested } from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppVirtualDevice } from "src/virtual-device/entities/virtual-device.entity";

export { PodType as PodTypeEnum };

export class PalAppDateTimeRange extends OmitType(DateTimeRangeBase, [
  "startMinutes",
  "endMinutes",
] as const) {
  static transToInstance(dateTimeRange: DateTimeRangeType) {
    if (!dateTimeRange) return null;
    const palAppDateTimeRange = new PalAppDateTimeRange();

    // 将Date对象转换为HH:mm格式的字符串
    const formatTime = (date: Date | string): string => {
      if (typeof date === "string") {
        return date;
      }
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    };

    palAppDateTimeRange.start = formatTime(dateTimeRange.start);
    palAppDateTimeRange.end = formatTime(dateTimeRange.end);
    return removeUndefinedProperties(palAppDateTimeRange);
  }
}

export class PalAppPodSetting extends OmitType(PodSettingBase, [
  "openTime",
] as const) {
  @ValidateNested()
  @Type(() => PalAppDateTimeRange)
  openTime?: PalAppDateTimeRange;

  static transToInstance(podSetting: PodSettingType) {
    if (!podSetting) return null;
    const palAppPodSetting = new PalAppPodSetting();
    palAppPodSetting.requireApproval = podSetting.requireApproval;
    palAppPodSetting.openTime = podSetting.openTime
      ? PalAppDateTimeRange.transToInstance(podSetting.openTime)
      : undefined;
    return removeUndefinedProperties(palAppPodSetting);
  }
}

export class PalAppPodDoc extends OmitType(PodBaseDoc, [
  "settings",
  "type",
] as const) {
  /**
   * 泡泡屋类型
   */
  @IsNotEmpty()
  @IsEnum(PodType)
  @ApiProperty({
    enum: PodType,
    enumName: "PodType",
    description: "泡泡屋类型",
    required: true,
  })
  type!: TypeofPodType;

  /**
   * 拥有者 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  owner!: PalAppVirtualDevice;

  /**
   * 泡泡屋设置
   */
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => PalAppPodSetting)
  settings!: PalAppPodSetting;
}

export class PalAppPod extends IntersectionType(PalAppPodDoc, MongoEntity) {
  static transToInstance(pod: TypeofPod) {
    if (!pod) return null;
    const palAppPod = new PalAppPod();
    palAppPod.createAt = pod.createAt;
    palAppPod.createBy = pod.createBy;
    palAppPod.digitalId = pod.digitalId;
    palAppPod.id = pod.id;
    palAppPod.memberCount = pod.memberCount;
    palAppPod.memberThumbnail = pod.memberThumbnail;
    palAppPod.owner = pod.owner
      ? PalAppVirtualDevice.transToInstance(pod.owner)
      : undefined;
    palAppPod.settings = pod.settings
      ? PalAppPodSetting.transToInstance(pod.settings)
      : undefined;
    palAppPod.title = pod.title;
    palAppPod.type = pod.type;
    palAppPod.updateAt = pod.updateAt;
    palAppPod.updateBy = pod.updateBy;
    return removeUndefinedProperties(palAppPod);
  }
}
