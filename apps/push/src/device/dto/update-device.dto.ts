import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateDeviceDto } from "./create-device.dto";
import { DeviceDoc } from "../entities/device.entity";

export class UpdateDeviceDto extends IntersectionType(
  PartialType(CreateDeviceDto),
  PickType(DeviceDoc, ["updateBy"]),
) {}
