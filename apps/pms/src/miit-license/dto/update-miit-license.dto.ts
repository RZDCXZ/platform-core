import { PartialType, PickType } from "@nestjs/swagger";

import { MIITLicenseDoc } from "../entities/miit-license.entity";

export class UpdateMIITLicenseDto extends PartialType(
  PickType(MIITLicenseDoc, ["model", "updateBy"] as const),
) {}
