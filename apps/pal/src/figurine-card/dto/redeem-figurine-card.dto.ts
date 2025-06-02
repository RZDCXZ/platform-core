import { IsNotEmpty, IsMongoId } from "class-validator";

export class RedeemFigurineCardDto {
  /**
   * 兑换用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uId: string;
}
