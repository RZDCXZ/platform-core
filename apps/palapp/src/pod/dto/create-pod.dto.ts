import { PickType } from "@nestjs/swagger";

import { PalAppPodDoc } from "../entities/pod.entity";

export class PalAppCreatePodDto extends PickType(PalAppPodDoc, [
  "title",
  "type",
  "settings",
] as const) {}
