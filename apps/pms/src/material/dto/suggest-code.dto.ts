import { PickType } from "@nestjs/swagger";

import { MaterialDoc } from "../entities/material.entity";

export class SuggestCodeDto extends PickType(MaterialDoc, ["type"] as const) {}

export class SuggestCodeResponse extends PickType(MaterialDoc, [
  "code",
] as const) {}
