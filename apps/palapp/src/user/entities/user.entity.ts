import { PalUser } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType, OmitType } from "@nestjs/swagger";
import { UserBaseDoc } from "@repo/shared-module/user/entities/user.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsOptional, IsString } from "class-validator";

import { MongoEntity } from "src/mongo";

export class PalAppUserDoc extends OmitType(UserBaseDoc, [
  "_password",
  "password",
  "dialingPrefix",
  "ns",
  "scope",
]) {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  name?: string;
}

export class PalAppUser extends IntersectionType(PalAppUserDoc, MongoEntity) {
  static transToInstance(user: PalUser) {
    if (!user) return null;
    const palappUser = new PalAppUser();
    palappUser.avatar = user.avatar;
    palappUser.createAt = user.createAt;
    palappUser.createBy = user.createBy;
    palappUser.data = user.data;
    palappUser.email = user.email;
    palappUser.id = user.id;
    palappUser.intro = user.intro;
    palappUser.language = user.language;
    palappUser.lastLoginIp = user.lastLoginIp;
    palappUser.lastSeenAt = user.lastSeenAt;
    palappUser.name = user.name;
    palappUser.nickname = user.nickname;
    palappUser.phone = user.phone;
    palappUser.registerIp = user.registerIp;
    palappUser.registerRegion = user.registerRegion;
    palappUser.roles = user.roles;
    palappUser.super = user.super;
    palappUser.updateAt = user.updateAt;
    palappUser.updateBy = user.updateBy;
    palappUser.username = user.username;
    return removeUndefinedProperties(palappUser);
  }
}
