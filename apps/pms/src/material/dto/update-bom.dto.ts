import { OmitType, PartialType } from "@nestjs/swagger";

import { AddBomDto } from "./add-bom.dto";

export class UpdateBomDto extends PartialType(
  OmitType(AddBomDto, ["materialId"] as const),
) {}
