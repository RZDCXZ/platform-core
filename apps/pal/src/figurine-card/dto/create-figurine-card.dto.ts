import { PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId } from "class-validator";

import { FigurineCardDoc } from "../entities/figurine-card.entity";

export class CreateFigurineCardDto extends PickType(FigurineCardDoc, [
  "code",
] as const) {
  /**
   * 小塑像ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurineId: string;
}
