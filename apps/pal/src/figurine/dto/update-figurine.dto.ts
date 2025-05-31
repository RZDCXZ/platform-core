import { OmitType } from "@nestjs/swagger";

import { FigurineDoc } from "./../entities/figurine.entity";

export class UpdateFigurineDto extends OmitType(FigurineDoc, [
  "character",
  "createBy",
] as const) {}
