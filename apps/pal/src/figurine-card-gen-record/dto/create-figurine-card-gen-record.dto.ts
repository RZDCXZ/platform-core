import { PickType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId } from "class-validator";

import { FigurineCardGenRecordDoc } from "../entities/figurine-card-gen-record.entity";

export class CreateFigurineCardGenRecordDto extends PickType(
  FigurineCardGenRecordDoc,
  ["quantity", "description", "createBy"] as const,
) {
  /**
   * 小塑像ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurineId: string;
}
