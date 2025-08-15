import { PickType } from "@nestjs/swagger";

import { PodDoc } from "../entities/pod.entity";

export class UpdatePodDto extends PickType(PodDoc, [
  "title",
  "type",
  "settings",
  "updateBy",
] as const) {}
