import { OmitType } from "@nestjs/swagger";

import { VdFamilyMemberDoc } from "../entities/virtual-device.entity";

export class AddVdFamilyMemberDto extends OmitType(VdFamilyMemberDoc, [
  "joinAt",
  "lastVisitAt",
]) {}
