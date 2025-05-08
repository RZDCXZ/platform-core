import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { UserBaseDoc } from "@repo/shared-module/user/entities/user.entity";
import { IsOptional, IsString, Matches } from "class-validator";

import { MongoEntity } from "src/mongo";

export class PalUserDoc extends OmitType(UserBaseDoc, ["password"]) {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  name?: string;

  /**
   * 密码
   */
  @IsOptional()
  @Matches(
    /^(?:(?=(.*\d))(?=(.*[A-Z]))(?=(.*[a-z]))|(?=(.*\d))(?=(.*[A-Z]))(?=(.*[\W_]))|(?=(.*\d))(?=(.*[a-z]))(?=(.*[\W_]))|(?=(.*[A-Z]))(?=(.*[a-z]))(?=(.*[\W_]))).{8,64}$/,
    {
      message:
        "The password must include a combination of three out of the following: uppercase letters, lowercase letters, numbers, and special characters. Additionally, its length must be between 8 to 64 characters.",
    },
  )
  @ApiProperty({
    type: String,
    writeOnly: true,
  })
  password?: string;
}

export class PalUser extends OmitType(
  IntersectionType(PalUserDoc, MongoEntity),
  ["_password"] as const,
) {}
