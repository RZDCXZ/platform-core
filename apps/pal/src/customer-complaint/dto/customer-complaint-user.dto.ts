import { PickType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate } from 'class-validator';

import { PalUser } from 'src/user/entities/user.entity';

export class GetCustomerComplaintUser extends PickType(PalUser, [
  'id',
  'nickname',
  'language',
  'lastSeenAt',
  'phone',
] as const) {
  /**
   * 会员有效期
   */
  @IsDate()
  @Type(() => Date)
  membershipExpireAt?: Date;
}
