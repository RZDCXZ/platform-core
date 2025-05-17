import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateSMSTemplateDto } from "./create-sms-template.dto";
import { SMSTemplateDoc } from "../entities/sms-template.entity";

export class UpdateSMSTemplateDto extends IntersectionType(
  PartialType(CreateSMSTemplateDto),
  PickType(SMSTemplateDoc, ["updateBy"]),
) {}
