import { OmitType } from "@nestjs/swagger";

import { UserBaseDoc } from "../entities/user.entity";

export class CreateUserDto extends OmitType(UserBaseDoc, [
  // 'lastSeenAt',
  // 'lastLoginIp',
  // 'registerIp',
  "_password",
  "scope",
]) {}
