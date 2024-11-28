import { IntersectionType, PartialType, PickType } from '@nestjs/swagger';

import { DeviceGiftCardDoc } from '../entities/device-gift-card.entity';

import { CreateDeviceGiftCardDto } from './create-device-gift-card.dto';

export class UpdateDeviceGiftCardDto extends PartialType(
  IntersectionType(
    PickType(DeviceGiftCardDoc, ['expireAt']),
    CreateDeviceGiftCardDto,
  ),
) {}
