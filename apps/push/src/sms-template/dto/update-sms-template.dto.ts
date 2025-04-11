import { PartialType } from '@nestjs/swagger';

import { CreateSMSTemplateDto } from './create-sms-template.dto';

export class UpdateSMSTemplateDto extends PartialType(CreateSMSTemplateDto) {}
