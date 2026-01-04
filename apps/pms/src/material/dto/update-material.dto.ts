import { PartialType, PickType } from "@nestjs/swagger";

import { CreateMaterialDto } from "./create-material.dto";

export class UpdateMaterialDto extends PartialType(
  PickType(CreateMaterialDto, [
    "description",
    "name",
    "picture",
    "archived",
    "archiveAt",
    "remark",
    "texture",
    "color",
    "supplierIds",
  ]),
) {}
