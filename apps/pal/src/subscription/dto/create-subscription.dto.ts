import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty } from 'class-validator';

import { SubscriptionDoc } from '../entities/subscription.entity';

export class CreateSubscriptionDto extends OmitType(SubscriptionDoc, [
  'plan',
  'status',
  'userScope',
] as const) {
  /**
   * 套餐 id
   */
  @IsNotEmpty()
  @IsMongoId()
  planId: string;
}
