import { PartialType } from "@nestjs/swagger";

import { CreateDeviceSeriesDto } from "./create-device-series.dto";

export class UpdateDeviceSeriesDto extends PartialType(CreateDeviceSeriesDto) {}
