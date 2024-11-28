import { PartialType, PickType } from '@nestjs/swagger';
import { IsMongoId, IsOptional, IsString } from 'class-validator';

import { DeviceGiftCardDoc } from '../entities/device-gift-card.entity';

export class UpdateDgcByRedeemDto extends PartialType(
  PickType(DeviceGiftCardDoc, ['sn', 'uid', 'useAt']),
) {
  /**
   * 订单 ID
   */
  @IsOptional()
  @IsString({ each: true })
  orderIds?: string[];

  /**
   * 订阅 ID
   */
  @IsOptional()
  @IsString()
  subscriptionId?: string;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;
}
