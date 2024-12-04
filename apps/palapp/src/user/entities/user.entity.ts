import { PalUser } from '@haivivi-platform/pal-sdk-ts';
import { IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsIP, IsOptional, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';

export class PalAppUserDoc {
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
   * 注册地区，存地区编号
   */
  @IsOptional()
  @IsString()
  registerRegion?: string;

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
   * 角色
   */
  @IsOptional()
  @IsString({ each: true })
  roles: string[];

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
  username?: string;
}

export class PalAppUser extends IntersectionType(PalAppUserDoc, MongoEntity) {
  static transToInstance(user: PalUser) {
    if (!user) return null;
    const palappUser = new PalAppUser();
    palappUser.avatar = user.avatar;
    palappUser.createAt = iosStringToDate(user.createAt);
    palappUser.createBy = user.createBy;
    palappUser.data = user.data;
    palappUser.email = user.email;
    palappUser.id = user.id;
    palappUser.intro = user.intro;
    palappUser.language = user.language;
    palappUser.lastLoginIp = user.lastLoginIp;
    palappUser.lastSeenAt = iosStringToDate(user.lastSeenAt);
    palappUser.name = user.name;
    palappUser.nickname = user.nickname;
    palappUser.phone = user.phone;
    palappUser.registerIp = user.registerIp;
    palappUser.registerRegion = user.registerRegion;
    palappUser.roles = user.roles;
    palappUser.super = user.super;
    palappUser.updateAt = iosStringToDate(user.updateAt);
    palappUser.updateBy = user.updateBy;
    palappUser.username = user.username;
    return removeUndefinedProperties(palappUser);
  }
}
