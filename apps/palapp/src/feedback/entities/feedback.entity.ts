import { Feedback, FeedbackType } from '@haivivi-platform/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

export const FeedbackTypeEnum: { [K in FeedbackType]: K } = {
  APP_WISH_LIST: 'APP_WISH_LIST',
  ABUSE_REPORT: 'ABUSE_REPORT',
};

@SortFields(['createAt'])
export class PalAppFeedbackDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(FeedbackTypeEnum)
  @ApiProperty({ enum: FeedbackTypeEnum, enumName: 'FeedbackType' })
  type: FeedbackType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  @IsNotEmpty()
  @IsString()
  content: string;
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
    palappFeedback.createAt = iosStringToDate(feedback.createAt);

    return removeUndefinedProperties(palappFeedback);
  }
}
