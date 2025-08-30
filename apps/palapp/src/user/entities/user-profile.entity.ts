import { PickType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsOptional, IsString } from "class-validator";

import { PalAppUser } from "./user.entity";

export class UserProfile extends PickType(PalAppUser, [
  "id",
  "nickname",
  "name",
  "avatar",
] as const) {
  @IsOptional()
  @IsString()
  palId?: string;

  static transToInstance(data: Partial<UserProfile>) {
    if (!data) return null;
    const userProfile = new UserProfile();
    userProfile.id = data.id;
    userProfile.nickname = data.nickname;
    userProfile.name = data.name;
    userProfile.avatar = data.avatar;
    userProfile.palId = data.palId;
    return removeUndefinedProperties(userProfile);
  }
}
