import { IntersectionType, PartialType } from "@nestjs/swagger";

import { CreateSMSSignatureDto } from "./create-sms-signature.dto";

export class UpdateSMSSignatureDto extends IntersectionType(
  PartialType(CreateSMSSignatureDto),
) {}
