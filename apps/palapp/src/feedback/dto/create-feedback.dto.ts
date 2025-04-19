import { OmitType } from "@nestjs/swagger";

import { PalAppFeedbackDoc } from "../entities/feedback.entity";

export class PalAppCreateFeedbackDto extends OmitType(PalAppFeedbackDoc, [
  "uid",
] as const) {}
