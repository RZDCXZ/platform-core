import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { RecipientDoc } from "../entities/recipient.entity";

import { CreateRecipientDto } from "./create-recipient.dto";

export class UpdateRecipientDto extends IntersectionType(
  PartialType(CreateRecipientDto),
  PickType(RecipientDoc, ["updateBy"]),
) {}
