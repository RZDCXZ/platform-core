import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class AddSubtractPointDto {
  /**
   * 积分分数
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  amount: number;
}
