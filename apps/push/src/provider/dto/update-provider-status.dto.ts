import { PickType } from "@nestjs/swagger";

import { ProviderDoc } from "../entities/provider.entity";

export class UpdateProviderStatusDto extends PickType(ProviderDoc, [
  "status",
]) {}
