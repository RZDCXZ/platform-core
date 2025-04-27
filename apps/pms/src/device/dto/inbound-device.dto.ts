import { PickType } from "@nestjs/swagger";

import { OutboundDeviceDto } from "./outbound-device.dto";

export class InboundDeviceDto extends PickType(OutboundDeviceDto, [
  "notes",
] as const) {}
