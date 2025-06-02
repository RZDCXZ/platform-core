import { IsNotEmpty, IsNumber } from "class-validator";

export class RebuildAccessPoliciesResult {
  @IsNotEmpty()
  @IsNumber()
  count: number;
}
