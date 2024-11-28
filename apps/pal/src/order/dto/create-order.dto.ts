import { OmitType } from '@nestjs/swagger';

import { OrderDoc } from '../entities/order.entity';

export class CreateOrderDto extends OmitType(OrderDoc, [
  'plan',
  'status',
  'userScope',
] as const) {}
