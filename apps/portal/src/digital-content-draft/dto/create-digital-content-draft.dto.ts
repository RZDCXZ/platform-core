import { PickType } from "@nestjs/swagger";

import { DigitalContentDraftDoc } from "../entities/digital-content-draft.entity";

export class CreateDigitalContentDraftDto extends PickType(
  DigitalContentDraftDoc,
  [
    "createBy",
    "title",
    "url",
    "type",
    "audioTrackMetadata",
    "status",
    "audioTrackId",
    "tags",
  ] as const,
) {}
