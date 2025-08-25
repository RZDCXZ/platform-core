import {
  PodMember as PodMemberType,
  ApprovalStatus as ApprovalStatusType,
  MemberStatus as MemberStatusType,
} from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty, IsOptional } from "class-validator";

import { ApprovalStatusEnum, MemberStatusEnum } from "./pod-member.entity";
import { PalAppPod } from "./pod.entity";

class PodMemberFields {
  /**
   * 用户审核状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatusEnum)
  @ApiProperty({
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
    description: "用户审核状态",
    required: true,
  })
  userStatus!: ApprovalStatusType;

  /**
   * 泡泡屋审核状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatusEnum)
  @ApiProperty({
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
    description: "泡泡屋审核状态",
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
   * 接收时间
   */
  @IsOptional()
  @ApiProperty({
    type: Date,
    description: "接收时间",
    required: false,
  })
  joinAt?: Date;

  /**
   * 拒绝时间
   */
  @IsOptional()
  @ApiProperty({
    type: Date,
    description: "拒绝时间",
    required: false,
  })
  rejectAt?: Date;
}

export class PalAppPodWithMember extends IntersectionType(
  PalAppPod,
  PodMemberFields,
) {
  static transToInstance(podMember: PodMemberType) {
    if (!podMember || !podMember.pod) return null;

    const palAppPodWithMember = new PalAppPodWithMember();

    // 继承 Pod 的所有属性
    const palAppPod = PalAppPod.transToInstance(podMember.pod);
    Object.assign(palAppPodWithMember, palAppPod);

    // 添加 Member 的属性
    palAppPodWithMember.userStatus = podMember.userStatus;
    palAppPodWithMember.podStatus = podMember.podStatus;
    palAppPodWithMember.status = podMember.status;
    palAppPodWithMember.joinAt = podMember.joinAt;
    palAppPodWithMember.rejectAt = podMember.rejectAt;

    return removeUndefinedProperties(palAppPodWithMember);
  }
}
