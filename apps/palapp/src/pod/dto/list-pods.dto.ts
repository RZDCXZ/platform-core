import { MemberRole, MemberStatus } from "@haivivi/pal-sdk-ts-fetch";
import { ApiPropertyOptional, IntersectionType, OmitType } from "@nestjs/swagger";
import { IsOptional, IsEnum, IsMongoId } from "class-validator";
import { QueryDto } from "src/common";
import { MemberRoleEnum, MemberStatusEnum } from "../entities/pod-member.entity";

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
    enumName: "MemberRole"
  })
  role?: MemberRole;

  /**
   * 成员状态
   */
  @IsOptional()
  @IsEnum(MemberStatusEnum)
  @ApiPropertyOptional({
    description: "成员状态",
    enum: MemberStatusEnum,
    enumName: "MemberStatus"
  })
  status?: MemberStatus;

  /**
   * 邀请人Id
   */
  @IsOptional()
  @IsMongoId()
  @ApiPropertyOptional({ description: "邀请人Id" })
  inviterId?: string;
}
