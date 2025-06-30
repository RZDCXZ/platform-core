import { PartialType } from "@nestjs/swagger";

import { CreateResourcePolicyDto } from "./create-resource-policy.dto";

export class UpdateResourcePolicyDto extends PartialType(
  CreateResourcePolicyDto,
) {}
