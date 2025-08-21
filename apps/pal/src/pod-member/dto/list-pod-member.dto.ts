import {
  ApiProperty,
  ApiPropertyOptional,
  IntersectionType,
  OmitType,
} from "@nestjs/swagger";
import { Expose, Transform, Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  ApprovalStatus,
  MemberRole,
  MemberStatus,
  PodMemberDoc,
} from "../entities/pod-member.entity";

const sortParams = getSortParams(PodMemberDoc);

export class ListPodMemberQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 泡泡屋 Id
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "podId" })
  @ApiProperty({ name: "podId" })
  "pod"?: string;

  /**
   * 成员虚拟设备 Id
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "virtualDeviceId" })
  @ApiProperty({ name: "virtualDeviceId" })
  "virtualDevice"?: string;

  /**
   * 邀请人虚拟设备 Id
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "inviterId" })
  @ApiProperty({ name: "inviterId" })
  "inviter"?: string;
  /**
   * 邀请人是否存在
   */
  @IsOptional()
  inviter_exists?: boolean;

  /**
   * 用户状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(ApprovalStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "用户状态筛选，支持多个值。格式: userStatus[]=PENDING&userStatus[]=APPROVED 或 userStatus=PENDING",
    enum: ApprovalStatus,
    isArray: true,
    example: ["PENDING", "APPROVED"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  "userStatus"?: ApprovalStatus[];

  /**
   * 泡泡屋状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(ApprovalStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "泡泡屋状态筛选，支持多个值。格式: podStatus[]=PENDING&podStatus[]=APPROVED 或 podStatus=PENDING",
    enum: ApprovalStatus,
    isArray: true,
    example: ["PENDING", "APPROVED"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  "podStatus"?: ApprovalStatus[];

  /**
   * 成员状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(MemberStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "成员状态筛选，支持多个值。格式: status[]=PENDING_JOIN&status[]=JOINED 或 status=PENDING_JOIN",
    enum: MemberStatus,
    isArray: true,
    example: ["PENDING_JOIN", "JOINED"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  "status"?: MemberStatus[];

  /**
   * 成员角色
   */
  @IsOptional()
  @IsArray()
  @IsEnum(MemberRole, { each: true })
  @ApiPropertyOptional({
    description:
      "成员角色筛选，支持多个值。格式: role[]=OWNER&role[]=MEMBER 或 role=OWNER",
    enum: MemberRole,
    isArray: true,
    example: ["OWNER", "MEMBER"],
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  "role"?: MemberRole[];

  /**
   * 成员别名 模糊查询
   */
  @IsOptional()
  @IsString()
  "alias_like"?: string;

  /**
   * 接收时间小于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "joinAt_lt"?: Date;

  /**
   * 接收时间小于等于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "joinAt_lte"?: Date;

  /**
   * 接收时间大于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "joinAt_gt"?: Date;

  /**
   * 接收时间大于等于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "joinAt_gte"?: Date;

  /**
   * 拒绝时间小于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "rejectAt_lt"?: Date;

  /**
   * 拒绝时间小于等于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "rejectAt_lte"?: Date;

  /**
   * 拒绝时间大于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "rejectAt_gt"?: Date;

  /**
   * 拒绝时间大于等于
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  "rejectAt_gte"?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
