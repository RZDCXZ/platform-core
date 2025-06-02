import { PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId, IsString } from "class-validator";

import { FigurineCardDoc } from "../entities/figurine-card.entity";

export class CreateFigurineCardDto extends PickType(FigurineCardDoc, [
  "createBy",
] as const) {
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
