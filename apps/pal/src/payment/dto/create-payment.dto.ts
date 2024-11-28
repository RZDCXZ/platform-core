import { OmitType } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

import { PaymentDoc } from '../entities/payment.entity';

export class CreatePaymentDto extends OmitType(PaymentDoc, [
  'subscription',
  'order',
  'planId',
  'userScope',
] as const) {
  /**
   * 订阅Id
   */
  @IsOptional()
  @IsMongoId()
  subscriptionId?: string;

  /**
   * 订单Id
   */
  @IsOptional()
  @IsMongoId()
  orderId?: string;
}
