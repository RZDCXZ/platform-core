import { OmitType } from "@nestjs/swagger";
import { ListFeedbackQuery } from "@repo/shared-module/feedback/dto/list-feedback.dto";
export class PalAppFeedbackQuery extends OmitType(ListFeedbackQuery, [
  "id",
  "uid",
  "userScope",
] as const) {}
