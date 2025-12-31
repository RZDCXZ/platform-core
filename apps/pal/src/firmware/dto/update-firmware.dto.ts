import { PartialType } from "@nestjs/swagger";

import { CreateFirmwareDto } from "./create-firmware.dto";

export class UpdateFirmwareDto extends PartialType(CreateFirmwareDto) {}
