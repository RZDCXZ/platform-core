import { Tag } from '@haivivi-platform/pal-sdk-ts';
import { IntersectionType } from '@nestjs/swagger';
import { IsHexColor, IsNotEmpty, IsString } from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';

export class PalAppTagDoc {
  /**
   * 标签名称
   */
  @IsNotEmpty()
  @IsString()
  name: string;

  /**
   * 标签颜色
   *
   * 格式 #hexstring
   *
   * @example #ffffff
   */
  @IsNotEmpty()
  @IsHexColor()
  color: string;
}

export class PalAppTag extends IntersectionType(PalAppTagDoc, MongoEntity) {
  static transToInstance(tag: Tag) {
    if (!tag) return null;
    const palappTag = new PalAppTag();
    palappTag.color = tag.color;
    palappTag.createAt = iosStringToDate(tag.createAt);
    palappTag.createBy = tag.createBy;
    palappTag.id = tag.id;
    palappTag.name = tag.name;
    palappTag.updateAt = iosStringToDate(tag.updateAt);
    palappTag.updateBy = tag.updateBy;
    return removeUndefinedProperties(palappTag);
  }
}
