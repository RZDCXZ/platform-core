import { OmitType } from '@nestjs/swagger';

import { MessageDoc } from '../entities/message.entity';

export class CreateMessageDto extends OmitType(MessageDoc, [
  'updateBy',
  'deleteAt',
  'deleteBy',
]) {}
