import { ApprovalStatus, MemberStatus } from "@haivivi/pal-sdk-ts-fetch";
import {
  ApiPropertyOptional,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";
import { IsOptional, IsEnum } from "class-validator";

import { QueryDto } from "src/common";

import {
  ApprovalStatusEnum,
  MemberStatusEnum,
} from "../entities/pod-member.entity";

export class PalAppListPodMembersQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 用户状态
   */
  @IsOptional()
  @IsEnum(ApprovalStatusEnum)
  @ApiPropertyOptional({
    description: "用户状态",
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
  })
  userStatus?: ApprovalStatus;

  /**
   * 泡泡屋状态
   */
  @IsOptional()
  @IsEnum(ApprovalStatusEnum)
  @ApiPropertyOptional({
    description: "泡泡屋状态",
    enum: ApprovalStatusEnum,
    enumName: "ApprovalStatus",
  })
  podStatus?: ApprovalStatus;

  /**
   * 成员状态
   */
  @IsOptional()
  @IsEnum(MemberStatusEnum)
  @ApiPropertyOptional({
    description: "成员状态",
    enum: MemberStatusEnum,
    enumName: "MemberStatus",
  })
  status?: MemberStatus;
}
