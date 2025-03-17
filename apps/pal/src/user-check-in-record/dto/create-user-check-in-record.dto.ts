import { PickType } from '@nestjs/swagger';

import { UserCheckInRecordDoc } from '../entities/user-check-in-record.entity';

export class CreateUserCheckInRecordDto extends PickType(UserCheckInRecordDoc, [
  'userId',
  'type',
  'checkInAt',
  'userAgent',
  'checkInIp',
] as const) {}
