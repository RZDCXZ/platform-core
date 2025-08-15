import { MemberRole } from "@haivivi/pal-sdk-ts-fetch";
import {
  ApiPropertyOptional,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";
import { IsOptional, IsEnum } from "class-validator";
import { QueryDto } from "src/common";
import { MemberRoleEnum } from "../entities/pod-member.entity";

export enum ListPodsType {
  /**
   * 我加入的
   */
  JOINED = "JOINED",

  /**
   * 被邀请的
   */
  INVITED = "INVITED",

  /**
   * 我申请的
   */
  REQUESTED = "REQUESTED",
}

export class PalAppListPodsQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 用户角色
   */
  @IsOptional()
  @IsEnum(MemberRoleEnum)
  @ApiPropertyOptional({
    description: "用户角色",
    enum: MemberRoleEnum,
    enumName: "MemberRole",
  })
  role?: MemberRole;

  /**
   * 成员与泡泡屋的关系状态
   * 该字段用于筛选不同关系下的成员，包含已加入的成员、属于被邀请的成员、属于主动加入的成员
   */
  @IsOptional()
  @IsEnum(ListPodsType)
  @ApiPropertyOptional({
    description:
      "成员与泡泡屋的关系状态",
    enum: ListPodsType,
    enumName: "ListPodsType",
  })
  status?: ListPodsType;
}
