import { PartialType } from "@nestjs/swagger";

import { CreateResourceLabelDto } from "./create-resource-label.dto";

export class UpdateResourceLabelDto extends PartialType(
  CreateResourceLabelDto,
) {}
