import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsIP,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { IsUsername } from "../../common/validate";

@Schema()
export class UserBaseDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String })
  scope!: string;

  /**
   * 所属命名空间
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "所属命名空间",
  })
  ns!: string;

  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "头像",
    required: false,
  })
  avatar?: string;

  /**
   * 简介
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "简介",
    required: false,
  })
  intro?: string;

  /**
   * 额外数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "额外数据",
    required: false,
  })
  data?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @IsEmail()
  @Prop()
  @ApiProperty({
    type: String,
    description: "邮箱",
    required: false,
  })
  email?: string;

  /**
   * 使用语言
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "使用语言",
    required: false,
  })
  language?: string;

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "最后活跃时间",
    required: false,
  })
  lastSeenAt?: Date;

  /**
   * 最后登录 IP
   */
  @IsOptional()
  @IsIP()
  @Prop()
  @ApiProperty({
    type: String,
    description: "最后登录 IP",
    required: false,
  })
  lastLoginIp?: string;

  /**
   * 昵称
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "昵称",
    required: false,
  })
  nickname?: string;

  /**
   * 真实存储密码的位置，不对外暴露
   */
  @IsOptional()
  @IsString()
  @Prop({
    type: String,
    select: false,
    required: false,
  })
  _password?: string;

  /**
   * 密码
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "密码",
    writeOnly: true,
    required: false,
  })
  password?: string;

  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "手机号",
    required: false,
  })
  phone?: string;

  /**
   * 注册 IP
   */
  @IsOptional()
  @IsIP()
  @Prop()
  @ApiProperty({
    type: String,
    description: "注册 IP",
    required: false,
  })
  registerIp?: string;

  /**
   * 注册地区，存地区编号
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "注册地区，存地区编号",
    required: false,
  })
  registerRegion?: string;

  /**
   * 角色
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  @ApiProperty({
    type: [String],
    description: "角色",
    required: false,
  })
  roles?: string[];

  /**
   * 是否超级管理员
   */
  @IsOptional()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "是否超级管理员",
    required: false,
  })
  super?: boolean;

  /**
   * 用户名
   */
  @IsOptional()
  @IsString()
  @IsUsername()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户名",
    required: false,
  })
  username?: string;

  /**
   * 区号
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "区号",
    required: false,
  })
  dialingPrefix?: string;
}
