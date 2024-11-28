import { OmitType } from '@nestjs/swagger';

import { DOTOperationItemDoc } from '../entities/discount-order-ticket.entity';

export class DOTOperationDto extends OmitType(DOTOperationItemDoc, [
  'action',
  'operatorId',
] as const) {}
