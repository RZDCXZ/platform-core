import { IsNotEmpty, IsMongoId, IsString } from "class-validator";

export class CreateFigurineCardDto {
  /**
   * 小塑像ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurineId: string;

  /**
   * 兑换码
   */
  @IsNotEmpty()
  @IsString()
  code: string;
}
