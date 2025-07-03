import { PickType } from "@nestjs/swagger";

import { MIITLicenseDoc } from "../entities/miit-license.entity";

export class CreateMIITLicenseDto extends PickType(MIITLicenseDoc, [
  "imei",
  "licenseNumber",
  "model",
  "createBy",
] as const) {}
