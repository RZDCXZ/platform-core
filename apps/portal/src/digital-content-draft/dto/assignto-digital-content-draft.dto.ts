import { PickType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DigitalContentDraftDoc } from "../entities/digital-content-draft.entity";

export class AssignToDigitalContentDraftDto extends PickType(
  DigitalContentDraftDoc,
  ["updateBy"],
) {
  @IsMongoId()
  @IsNotEmpty()
  assignTo!: string;
}
