import { IsNotEmpty, IsNumber } from 'class-validator';

export class VirtualDeviceCountResult {
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
