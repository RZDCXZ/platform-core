import { PickType } from "@nestjs/swagger";

import { FigurineCardDoc } from "../entities/figurine-card.entity";

export class GenFigurineCardDto extends PickType(FigurineCardDoc, [
  "code",
  "genRecordId",
  "figurine",
] as const) {}
