import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateRecipientDto } from "./create-recipient.dto";
import { RecipientDoc } from "../entities/recipient.entity";

export class UpdateRecipientDto extends IntersectionType(
  PartialType(CreateRecipientDto),
  PickType(RecipientDoc, ["updateBy"]),
) {}
