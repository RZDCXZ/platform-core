import { OmitType } from "@nestjs/swagger";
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
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;
}
