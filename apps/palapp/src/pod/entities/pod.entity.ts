import {
  DateTimeRange as DateTimeRangeType,
  PodMember as PodMemberType,
  PodSetting as PodSettingType,
  PodType as TypeofPodType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { DateTimeRange as DateTimeRangeBase } from "@repo/shared-module/common/entities/datetime-range.entity";
import { PodType } from "@repo/shared-module/pod/entities/enums";
import { PodSetting as PodSettingBase } from "@repo/shared-module/pod/entities/pod-setting.entity";
import { PodBaseDoc } from "@repo/shared-module/pod/entities/pod.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  ValidateNested,
} from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppVirtualDevice } from "src/virtual-device";

import { PalAppPodMember, PalAppPodMemberWithoutPod } from "./pod-member.entity";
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

export class PalAppPodMemberWithoutPodDoc extends OmitType(PalAppPodMember, [
  "pod",
] as const) {}

export class PalAppPodDoc extends OmitType(PodBaseDoc, [
  "settings",
  "type",
] as const) {
  /**
   * 当前成员信息
   */
  @IsNotEmpty()
  @ValidateNested()
  @Type(() => PalAppPodMemberWithoutPodDoc)
  @ApiProperty({
    type: PalAppPodMemberWithoutPodDoc,
    description: "当前成员信息",
    required: true,
  })
  me!: PalAppPodMemberWithoutPodDoc;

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
  static transToInstance(podMember: PodMemberType) {
    if (!podMember || !podMember.pod) return null;

    const palAppPod = new PalAppPod();

    // 设置 Pod 的基本属性
    palAppPod.createAt = podMember.pod.createAt;
    palAppPod.createBy = podMember.pod.createBy;
    palAppPod.digitalId = podMember.pod.digitalId;
    palAppPod.id = podMember.pod.id;
    palAppPod.memberCount = podMember.pod.memberCount;
    palAppPod.memberThumbnail = podMember.pod.memberThumbnail;
    palAppPod.owner = podMember.pod.owner
      ? PalAppVirtualDevice.transToInstance(podMember.pod.owner)
      : undefined;
    palAppPod.settings = podMember.pod.settings
      ? PalAppPodSetting.transToInstance(podMember.pod.settings)
      : undefined;
    palAppPod.title = podMember.pod.title;
    palAppPod.type = podMember.pod.type;
    palAppPod.updateAt = podMember.pod.updateAt;
    palAppPod.updateBy = podMember.pod.updateBy;

    // me（不含 pod）
    palAppPod.me = PalAppPodMember.transToInstanceWithoutPod(
      podMember,
    ) as PalAppPodMemberWithoutPod;

    return removeUndefinedProperties(palAppPod);
  }
}
