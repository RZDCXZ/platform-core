import { OmitType } from "@nestjs/swagger";

import { ProviderDoc } from "../entities/provider.entity";

export class CreateProviderDto extends OmitType(ProviderDoc, [
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {}
