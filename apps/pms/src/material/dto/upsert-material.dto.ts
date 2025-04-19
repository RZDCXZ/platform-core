import { PickType } from "@nestjs/swagger";

import { MaterialDoc } from "../entities/material.entity";

export class UpsertMaterialDto extends PickType(MaterialDoc, [
  "code",
  "name",
  "description",
]) {}
