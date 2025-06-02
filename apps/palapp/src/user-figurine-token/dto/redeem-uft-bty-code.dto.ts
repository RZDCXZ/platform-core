import { IsNotEmpty, IsString } from "class-validator";

export class RedeemUFTByCodeDto {
  @IsNotEmpty()
  @IsString()
  code: string;
}
