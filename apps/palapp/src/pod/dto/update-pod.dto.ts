import { PartialType } from "@nestjs/swagger";

import { PalAppCreatePodDto } from "./create-pod.dto";

export class PalAppUpdatePodDto extends PartialType(PalAppCreatePodDto) {}
