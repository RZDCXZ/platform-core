import { IsNotEmpty, IsNumber } from "class-validator";

export class DeviceSeriesCountResult {
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
