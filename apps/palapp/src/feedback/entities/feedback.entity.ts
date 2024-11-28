import { Feedback } from '@haivivi/pal-sdk-ts';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsNotEmpty, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { SortFields } from 'src/lib/sort';
import { MongoEntity } from 'src/mongo';

export enum FeedbackType {
  APP_WISH_LIST = 'APP_WISH_LIST',
  ABUSE_REPORT = 'ABUSE_REPORT', // 不当行为报告
}

@SortFields(['createAt'])
export class PalAppFeedbackDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(FeedbackType)
  @ApiProperty({ enum: FeedbackType, enumName: 'FeedbackType' })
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
