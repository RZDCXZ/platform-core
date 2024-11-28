import { PartialType } from '@nestjs/swagger';

import { CreateDeviceSellerDto } from './create-device-seller.dto';

export class UpdateDeviceSellerDto extends PartialType(CreateDeviceSellerDto) {}
