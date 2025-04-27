import { OmitType } from "@nestjs/swagger";

import { DeviceSellerDoc } from "../entities/device-seller.entity";

export class CreateDeviceSellerDto extends OmitType(DeviceSellerDoc, [
  "sellerNo",
]) {}
