import { ApiProperty, IntersectionType, OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsIP,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

import { IsUsername } from 'src/common/validate';
import { MongoEntity } from 'src/mongo';

export class PalUserDoc {
  /**
   * 头像
   */
  @IsOptional()
  @IsString()
  avatar?: string;

  /**
   * 简介
   */
  @IsOptional()
  @IsString()
  intro?: string;

  /**
   * 额外数据
   */
  @IsOptional()
  @IsString()
  data?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @IsEmail()
  email?: string;

  /**
   * 使用语言
   */
  @IsOptional()
  @IsString()
  language?: string;

  /**
   * 最后活跃时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastSeenAt?: Date;

  /**
   * 最后登录 IP
   */
  @IsOptional()
  @IsIP()
  lastLoginIp?: string;

  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * 昵称
   */
  @IsOptional()
  @IsString()
  nickname?: string;

  /**
   * 所属命名空间
   */
  @IsNotEmpty()
  @IsString()
  ns: string;

  /**
   * 真是存储密码的位置，不对外暴露
   */
  @IsOptional()
  @IsString()
  _password?: string;

  /**
   * 密码
   */
  @IsOptional()
  @Matches(
    /^(?:(?=(.*\d))(?=(.*[A-Z]))(?=(.*[a-z]))|(?=(.*\d))(?=(.*[A-Z]))(?=(.*[\W_]))|(?=(.*\d))(?=(.*[a-z]))(?=(.*[\W_]))|(?=(.*[A-Z]))(?=(.*[a-z]))(?=(.*[\W_]))).{8,64}$/,
    {
      message:
        'The password must include a combination of three out of the following: uppercase letters, lowercase letters, numbers, and special characters. Additionally, its length must be between 8 to 64 characters.',
    },
  )
  @ApiProperty({ type: String, writeOnly: true })
  password?: string;

  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  phone?: string;

  /**
   * 注册 IP
   */
  @IsOptional()
  @IsIP()
  registerIp?: string;

  /**
   * 注册地区，存地区编号
   */
  @IsOptional()
  @IsString()
  registerRegion?: string;

  /**
   * 角色
   */
  @IsOptional()
  @IsString({ each: true })
  roles?: string[];

  /**
   * 是否超级管理员
   */
  @IsOptional()
  @IsBoolean()
  super?: boolean;

  /**
   * 用户名
   */
  @IsOptional()
  @IsString()
  @IsUsername()
  username?: string;

  @IsNotEmpty()
  @IsString()
  scope: string;

  /**
   * 区号
   */
  @IsOptional()
  @IsString()
  dialingPrefix?: string;
}

export class PalUser extends OmitType(
  IntersectionType(PalUserDoc, MongoEntity),
  ['_password'] as const,
) {}
