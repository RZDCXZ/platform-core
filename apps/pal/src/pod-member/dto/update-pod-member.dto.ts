import { ApiProperty, PickType } from "@nestjs/swagger";

import {
  ApprovalStatus,
  MemberRole,
  PodMemberDoc,
} from "../entities/pod-member.entity";
import { IsEnum, IsOptional } from "class-validator";
import { Prop } from "@nestjs/mongoose";

export class UpdatePodMemberDto extends PickType(PodMemberDoc, [
  "alias",
  "updateBy",
] as const) {
  /**
   * 用户状态
   */
  @IsOptional()
  @IsEnum(ApprovalStatus)
  @ApiProperty({
    enum: ApprovalStatus,
    enumName: "ApprovalStatus",
  })
  @Prop({ type: String, enum: ApprovalStatus })
  userStatus?: ApprovalStatus;
  /**
   * 泡泡屋状态
   */
  @IsOptional()
  @IsEnum(ApprovalStatus)
  @ApiProperty({
    enum: ApprovalStatus,
    enumName: "ApprovalStatus",
  })
  @Prop({ type: String, enum: ApprovalStatus })
  podStatus?: ApprovalStatus;
  /**
   * 成员角色，默认为 MEMBER
   */
  @IsOptional()
  @IsEnum(MemberRole)
  @ApiProperty({
    enum: MemberRole,
    enumName: "MemberRole",
  })
  @Prop({ default: MemberRole.MEMBER })
  role?: MemberRole;
}
