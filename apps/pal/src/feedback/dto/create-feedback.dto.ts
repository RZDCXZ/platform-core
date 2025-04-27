import { OmitType } from "@nestjs/swagger";

import { FeedbackDoc } from "../entities/feedback.entity";

export class CreateFeedbackDto extends OmitType(FeedbackDoc, [
  "userScope",
] as const) {}
