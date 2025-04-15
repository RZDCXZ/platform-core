import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { MessageDoc } from '../entities/message.entity';

import { CreateMessageDto } from './create-message.dto';

export class UpdateMessageDto extends IntersectionType(
  PartialType(CreateMessageDto),
  PickType(MessageDoc, ['updateBy']),
) {}
