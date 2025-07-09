import { PickType } from "@nestjs/swagger";

import { DigitalContentDraftDoc } from "../entities/digital-content-draft.entity";

export class UpdateStatusDto extends PickType(DigitalContentDraftDoc, [
  "status",
  "updateBy",
]) {}
