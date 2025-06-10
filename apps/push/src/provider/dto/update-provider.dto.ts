import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";

import { CreateProviderDto } from "./create-provider.dto";
import { ProviderDoc } from "../entities/provider.entity";

export class UpdateProviderDto extends IntersectionType(
  OmitType(PartialType(CreateProviderDto), ["status"] as const),
  PickType(ProviderDoc, ["updateBy"]),
) {}
