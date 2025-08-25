import { Feedback, FeedbackType } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import {
  FeedbackBaseDoc,
  FeedbackType as FeedbackTypeEnum,
} from "@repo/shared-module/feedback/entities/feedback.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsEnum, IsNotEmpty } from "class-validator";

import { MongoEntity } from "src/mongo";

export { FeedbackTypeEnum };

export class PalAppFeedbackDoc extends OmitType(FeedbackBaseDoc, [
  "userScope",
  "type",
] as const) {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(FeedbackTypeEnum)
  @ApiProperty({
    enum: FeedbackTypeEnum,
    enumName: "FeedbackType",
  })
  type: FeedbackType;
}

export class PalAppFeedback extends IntersectionType(
  PalAppFeedbackDoc,
  MongoEntity,
) {
  static transToInstance(feedback: Feedback) {
    if (!feedback) return null;

    const palappFeedback = new PalAppFeedback();
    palappFeedback.id = feedback.id;
    palappFeedback.uid = feedback.uid;
    palappFeedback.type = feedback.type;
    palappFeedback.content = feedback.content;
    palappFeedback.createAt = feedback.createAt;

    return removeUndefinedProperties(palappFeedback);
  }
}
