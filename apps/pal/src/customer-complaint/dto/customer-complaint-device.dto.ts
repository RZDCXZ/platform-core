import { PickType } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import { PalDevice } from 'src/device';

export class GetCustomerComplaintDevice extends PickType(PalDevice, [
  'id',
  'sn',
  'sku',
  'mfr',
  'seller',
  'status',
  'statUpdDesc',
  'lastSeenAt',
  'createAt',
  'updateAt',
] as const) {}

export class ListCustomerComplaintDevice extends PickType(PalDevice, [
  'id',
  'sn',
] as const) {}

export class ListCustomerComplaintDeviceQuery {
  /*
   * sn
   */
  @IsOptional()
  @IsString()
  sn?: string;
}
