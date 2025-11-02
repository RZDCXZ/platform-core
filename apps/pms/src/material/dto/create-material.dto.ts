import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { MaterialDoc } from "../entities/material.entity";

export class CreateMaterialDto extends IntersectionType(
  OmitType(MaterialDoc, ["bom", "resources", "code", "suppliers"]),
  PartialType(PickType(MaterialDoc, ["code"])),
) {
  /**
   * supplier
   */
  @IsOptional()
  @IsMongoId({ each: true })
  supplierIds?: string[];
}
