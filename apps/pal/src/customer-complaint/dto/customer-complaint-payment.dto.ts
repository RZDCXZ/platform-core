import { ApiProperty, PickType } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { Payment } from 'src/payment';
import { PlanPeriod } from 'src/plan';

export class ListCustomerComplaintPayment extends PickType(Payment, [
  'id',
  'planId',
  'amount',
  'channel',
  'purchaseAt',
  'data',
] as const) {
  @IsNotEmpty()
  @IsString()
  planName: string;

  @IsNotEmpty()
  @IsEnum(PlanPeriod)
  @ApiProperty({ enum: PlanPeriod, enumName: 'PlanPeriod' })
  planPeriod: PlanPeriod;
}

export class ListCustomerComplaintPaymentQuery extends QueryDto {}
