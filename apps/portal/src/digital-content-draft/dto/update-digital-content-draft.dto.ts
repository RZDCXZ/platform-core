import { PickType } from "@nestjs/swagger";

import { DigitalContentDraftDoc } from "../entities/digital-content-draft.entity";

export class UpdateDigitalContentDraftDto extends PickType(
  DigitalContentDraftDoc,
  ["updateBy", "title", "annotation", "audioTrackMetadata"],
) {}
