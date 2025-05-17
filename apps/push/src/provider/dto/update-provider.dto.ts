import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateProviderDto } from "./create-provider.dto";
import { ProviderDoc } from "../entities/provider.entity";

export class UpdateProviderDto extends IntersectionType(
  PartialType(CreateProviderDto),
  PickType(ProviderDoc, ["updateBy"]),
) {}
