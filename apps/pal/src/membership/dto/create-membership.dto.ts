import { OmitType, PickType } from "@nestjs/swagger";

import { MembershipDoc } from "../entities/membership.entity";

export class CreateMembershipDto extends OmitType(MembershipDoc, [
  "active",
  "expireAt",
  "expiryUnixSec",
  "userScope",
  "palId",
] as const) {}

export class GetMembershipByUserDto extends PickType(MembershipDoc, [
  "uid",
] as const) {}
