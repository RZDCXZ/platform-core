import { PodDoc } from "../entities/pod.entity";
import { PickType } from "@nestjs/swagger";

export class UpdatePodDto extends PickType(
  PodDoc,
  ["title", "type", "settings", "updateBy"] as const
){}
