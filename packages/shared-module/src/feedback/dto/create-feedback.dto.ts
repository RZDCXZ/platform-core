import { OmitType } from "@nestjs/swagger";

import { FeedbackBaseDoc } from "../entities/feedback.entity";

export class CreateFeedbackDto extends OmitType(FeedbackBaseDoc, [
  "userScope",
] as const) {}
