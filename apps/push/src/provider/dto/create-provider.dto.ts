import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { ProviderDoc } from "../entities/provider.entity";

export class CreateProviderDto extends OmitType(ProviderDoc, [
  "project",
  "updateBy",
  "status",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsMongoId()
  @IsNotEmpty()
  @Expose({ name: "projectId" })
  @ApiProperty({ name: "projectId" })
  project!: string;
}
