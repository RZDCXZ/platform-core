import { OmitType } from '@nestjs/swagger';

import { PublishMessageDoc } from '../entities/publish-message.entity';

export class CreatePublishMessageDto extends OmitType(PublishMessageDoc, [
  'status',
  'uid',
  'userScope',
] as const) {}
