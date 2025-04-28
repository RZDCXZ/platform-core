import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { DeviceDoc } from "../entities/device.entity";

import { CreateDeviceDto } from "./create-device.dto";

export class UpdateDeviceDto extends IntersectionType(
  PartialType(CreateDeviceDto),
  PickType(DeviceDoc, ["updateBy"]),
) {}
