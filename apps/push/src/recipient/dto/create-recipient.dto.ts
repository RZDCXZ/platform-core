import { OmitType } from '@nestjs/swagger';

import { RecipientDoc } from '../entities/recipient.entity';

export class CreateRecipientDto extends OmitType(RecipientDoc, [
  'updateBy',
  'deleteAt',
  'deleteBy',
]) {}
