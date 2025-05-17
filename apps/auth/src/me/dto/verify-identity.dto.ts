import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

import { IsIdentity, IsRealName } from "src/common/validate";

import { IdentityType } from "../../user/entities/user.entity";

export class VerifyIdentityDto {
  @IsNotEmpty()
  @IsString()
  @IsRealName()
  name: string;

  @IsNotEmpty()
  @IsString()
  @IsIdentity()
  identity: string;

  @IsNotEmpty()
  @IsEnum(IdentityType)
  @ApiProperty({
    enum: IdentityType,
    enumName: "IdentityType",
  })
  type: IdentityType;
}
