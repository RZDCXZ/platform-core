import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { PodDoc } from "../entities/pod.entity";

export class CreatePodDto extends PickType(PodDoc, [
  "title",
  "type",
  "settings",
  "createBy",
] as const) {
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "ownerId" })
  @ApiProperty({ name: "ownerId" })
  owner: string;
}
