import { IsNotEmpty, IsNumber } from 'class-validator';

export class NamespaceCountResult {
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
