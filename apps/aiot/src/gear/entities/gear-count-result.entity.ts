import { IsNotEmpty, IsNumber } from 'class-validator';

export class GearCountResult {
  /**
   * count
   */
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
