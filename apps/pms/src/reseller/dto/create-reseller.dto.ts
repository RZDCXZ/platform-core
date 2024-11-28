import { OmitType } from '@nestjs/swagger';

import { ResellerDoc } from '../entities/reseller.entity';

export class CreateResellerDto extends OmitType(ResellerDoc, [
  'lastOutboundAt',
  'lastOutboundQty',
  'lastOutboundTxn',
  'totalOutboundQty',
]) {}
