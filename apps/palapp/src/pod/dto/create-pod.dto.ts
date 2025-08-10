import { PalAppPodDoc } from "../entities/pod.entity";
import { PickType } from "@nestjs/swagger";

export class PalAppCreatePodDto extends PickType(
  PalAppPodDoc,
  ["title", "type", "settings"] as const
) {}
