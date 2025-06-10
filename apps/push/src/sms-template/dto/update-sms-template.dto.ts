import { IntersectionType, PartialType } from "@nestjs/swagger";

import { CreateSMSTemplateDto } from "./create-sms-template.dto";

export class UpdateSMSTemplateDto extends IntersectionType(
  PartialType(CreateSMSTemplateDto),
) {}
