import { Membership } from '@haivivi-platform/pal-sdk-ts';
import { Prop } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';

export class PalAppMembershipDoc {
  /**
   * 会员过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  expireAt: Date;

  /**
   * 用户 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  uid: string;

  /**
   * 激活状态
   */
  @ApiProperty({ type: 'boolean' })
  active: boolean;

  /**
   * gtm 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  gtmLabels?: string[];
}

export class PalAppMembership extends IntersectionType(
  PalAppMembershipDoc,
  MongoEntity,
) {
  static transToInstance(membership: Membership) {
    if (!membership) return null;
    const palappMembership = new PalAppMembership();
    palappMembership.active = membership.active;
    palappMembership.createAt = iosStringToDate(membership.createAt);
    palappMembership.createBy = membership.createBy;
    palappMembership.expireAt = iosStringToDate(membership.expireAt);
    palappMembership.gtmLabels = membership.gtmLabels;
    palappMembership.id = membership.id;
    palappMembership.uid = membership.uid;
    palappMembership.updateAt = iosStringToDate(membership.updateAt);
    palappMembership.updateBy = membership.updateBy;
    return removeUndefinedProperties(palappMembership);
  }
}
