import { PartialType, PickType } from "@nestjs/swagger";

import { PalAppVdFamilyMemberDoc } from "../entities/virtual-device.entity";

export class PalAppUpdateVdFamilyMemberDto extends PartialType(
  PickType(PalAppVdFamilyMemberDoc, ["relationship"]),
) {}
