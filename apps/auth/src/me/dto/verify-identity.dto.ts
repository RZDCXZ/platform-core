import { ApiProperty } from "@nestjs/swagger";
import { IsRealName, IsIdentity } from "@repo/shared-module/common/validate";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

import { settings } from "src/config";

import { IdentityType } from "../../user/entities/user.entity";

export class VerifyIdentityDto {
  @IsNotEmpty()
  @IsString()
  @IsRealName()
  name: string;

  @IsNotEmpty()
  @IsString()
  @IsIdentity(settings.identityVerify.provider === "fake")
  identity: string;

  @IsNotEmpty()
  @IsEnum(IdentityType)
  @ApiProperty({
    enum: IdentityType,
    enumName: "IdentityType",
  })
  type: IdentityType;
}
