import { IsNotEmpty, IsNumber } from 'class-validator';

export class ProductCountResult {
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
