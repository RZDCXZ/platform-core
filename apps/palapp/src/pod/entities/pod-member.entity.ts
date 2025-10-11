import {
  ApprovalStatus as ApprovalStatusType,
  MemberRole as MemberRoleType,
  MemberStatus as MemberStatusType,
  PodMember as PodMemberType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import {
  ApprovalStatus as ApprovalStatusEnum,
  MemberRole as MemberRoleEnum,
  MemberStatus as MemberStatusEnum,
} from "@repo/shared-module/pod/entities/enums";
import { PodMemberDoc as PodMemberBaseDoc } from "@repo/shared-module/pod/entities/pod-member.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { MongoEntity } from "src/mongo";
import { PalAppVirtualDevice } from "src/virtual-device/entities/virtual-device.entity";

import { PalAppPod } from "./pod.entity";

export { ApprovalStatusEnum, MemberRoleEnum, MemberStatusEnum };

export class PalAppPodMemberDoc extends OmitType(PodMemberBaseDoc, [
  "userStatus",
  "podStatus",
  "status",
  "role",
] as const) {
  /**
   * 用户状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatusEnum)
  @ApiProperty({
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
    description: "用户状态",
    required: true,
  })
  userStatus!: ApprovalStatusType;

  /**
   * 泡泡屋状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatusEnum)
  @ApiProperty({
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
    description: "泡泡屋状态",
    required: true,
  })
  podStatus!: ApprovalStatusType;

  /**
   * 成员状态
   */
  @IsNotEmpty()
  @IsEnum(MemberStatusEnum)
  @ApiProperty({
    enum: MemberStatusEnum,
    enumName: "MemberStatus",
    description: "成员状态",
    required: true,
  })
  status!: MemberStatusType;

  /**
   * 成员角色，默认为 MEMBER
   */
  @IsNotEmpty()
  @IsEnum(MemberRoleEnum)
  @ApiProperty({
    enum: MemberRoleEnum,
    enumName: "MemberRole",
    description: "成员角色，默认为 MEMBER",
    default: MemberRoleEnum.MEMBER,
    required: true,
  })
  role!: MemberRoleType;

  /**
   * 泡泡屋
   */
  @IsNotEmpty()
  @IsMongoId()
  pod!: PalAppPod;

  /**
   * 成员虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDevice!: PalAppVirtualDevice;

  /**
   * 邀请人虚拟设备
   */
  @IsOptional()
  @IsMongoId()
  inviter?: PalAppVirtualDevice;
}

export class PalAppPodMember extends IntersectionType(
  PalAppPodMemberDoc,
  MongoEntity,
) {
  static transToInstance(podMember: PodMemberType) {
    if (!podMember) return null;
    const palAppPodMember = new PalAppPodMember();
    palAppPodMember.createAt = podMember.createAt;
    palAppPodMember.createBy = podMember.createBy;
    palAppPodMember.id = podMember.id;
    palAppPodMember.pod = PalAppPod.transToInstance(podMember);

    palAppPodMember.virtualDevice = podMember.virtualDevice
      ? PalAppVirtualDevice.transToInstance(podMember.virtualDevice)
      : undefined;
    palAppPodMember.inviter = podMember.inviter
      ? PalAppVirtualDevice.transToInstance(podMember.inviter)
      : undefined;
    palAppPodMember.userStatus = podMember.userStatus;
    palAppPodMember.podStatus = podMember.podStatus;
    palAppPodMember.status = podMember.status;
    palAppPodMember.role = podMember.role;
    palAppPodMember.alias = podMember.alias;
    palAppPodMember.joinAt = podMember.joinAt;
    palAppPodMember.rejectAt = podMember.rejectAt;
    palAppPodMember.updateAt = podMember.updateAt;
    palAppPodMember.updateBy = podMember.updateBy;
    return removeUndefinedProperties(palAppPodMember);
  }

  // 构造不包含 pod 字段的成员，避免递归调用
  static transToInstanceWithoutPod(podMember: PodMemberType) {
    if (!podMember) return null;
    const pal = new PalAppPodMember();
    pal.createAt = podMember.createAt;
    pal.createBy = podMember.createBy;
    pal.id = podMember.id;
    pal.virtualDevice = podMember.virtualDevice
      ? PalAppVirtualDevice.transToInstance(podMember.virtualDevice)
      : undefined;
    pal.inviter = podMember.inviter
      ? PalAppVirtualDevice.transToInstance(podMember.inviter)
      : undefined;
    pal.userStatus = podMember.userStatus;
    pal.podStatus = podMember.podStatus;
    pal.status = podMember.status;
    pal.role = podMember.role;
    pal.alias = podMember.alias;
    pal.joinAt = podMember.joinAt;
    pal.rejectAt = podMember.rejectAt;
    pal.updateAt = podMember.updateAt;
    pal.updateBy = podMember.updateBy;
    return removeUndefinedProperties(pal) as PalAppPodMemberWithoutPod;
  }
}

export type PalAppPodMemberWithoutPod = Omit<PalAppPodMember, "pod">;
