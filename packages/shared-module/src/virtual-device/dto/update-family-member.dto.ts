import { PartialType, PickType } from "@nestjs/swagger";

import { VdFamilyMemberDoc } from "../entities/vd-family-member.entity";

export class UpdateVdFamilyMemberDto extends PartialType(
  PickType(VdFamilyMemberDoc, ["relationship"]),
) {}
