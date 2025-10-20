import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";

import { MaterialDoc } from "../entities/material.entity";

export class CreateMaterialDto extends IntersectionType(
  OmitType(MaterialDoc, ["bom", "resources", "code"]),
  PartialType(PickType(MaterialDoc, ["code"])),
) {}
