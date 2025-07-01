import { PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId } from "class-validator";

import { FigurineDoc } from "./../entities/figurine.entity";

export class CreateFigurineDto extends PickType(FigurineDoc, [
  "figure",
  "createBy",
  "avatar",
  "cover",
  "name",
] as const) {
  /**
   * 角色ID
   */
  @IsNotEmpty()
  @IsMongoId()
  characterId: string;
}
