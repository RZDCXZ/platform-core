import { IsMongoId, IsNotEmpty } from "class-validator";
import { PodDoc } from "../entities/pod.entity";
import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";

export class CreatePodDto extends PickType(
  PodDoc,
  ["title", "type", "settings", "createBy"] as const
) {
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "ownerId" })
  @ApiProperty({ name: "ownerId"})
  owner: string;
}
