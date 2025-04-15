import { OmitType } from '@nestjs/swagger';

import { SMSTemplateDoc } from '../entities/sms-template.entity';

export class CreateSMSTemplateDto extends OmitType(SMSTemplateDoc, [
  'updateBy',
  'deleteAt',
  'deleteBy',
]) {}
