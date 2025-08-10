import { Prop, Schema, } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

import { ApprovalStatus, MemberStatus, MemberRole } from "./enums";

@Schema()
export class PodMemberDoc extends MongoBaseDoc {

  /**
   * 用户状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  @ApiProperty({
    enum: ApprovalStatus,
    enumName: "ApprovalStatus",
    description: "用户状态",
    required: true,
  })
  @Prop({ type: String, enum: ApprovalStatus })
  userStatus!: ApprovalStatus;

  /**
   * 泡泡屋状态
   */
  @IsNotEmpty()
  @IsEnum(ApprovalStatus)
  @ApiProperty({
    enum: ApprovalStatus,
    enumName: "ApprovalStatus",
    description: "泡泡屋状态",
    required: true,
  })
  @Prop({ type: String, enum: ApprovalStatus })
  podStatus!: ApprovalStatus;

  /**
   * 成员状态
   */
  @IsNotEmpty()
  @IsEnum(MemberStatus)
  @ApiProperty({
    enum: MemberStatus,
    enumName: "MemberStatus",
    description: "成员状态",
    required: true,
  })
  @Prop({ type: String, enum: MemberStatus })
  status!: MemberStatus;

  /**
   * 成员角色，默认为 MEMBER
   */
  @IsNotEmpty()
  @IsEnum(MemberRole)
  @ApiProperty({
    enum: MemberRole,
    enumName: "MemberRole",
    description: "成员角色，默认为 MEMBER",
    default: MemberRole.MEMBER,
    required: true,
  })
  @Prop({ default: MemberRole.MEMBER })
  role!: MemberRole;

  /**
   * 成员别名
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "成员别名",
    required: false,
  })
  alias?: string;

  /**
   * 接收时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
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
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "拒绝时间",
    required: false,
  })
  rejectAt?: Date;
}
