import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { SMSTemplateDoc } from '../entities/sms-template.entity';

import { CreateSMSTemplateDto } from './create-sms-template.dto';

export class UpdateSMSTemplateDto extends IntersectionType(
  PartialType(CreateSMSTemplateDto),
  PickType(SMSTemplateDoc, ['updateBy']),
) {}
