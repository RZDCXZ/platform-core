import { Membership } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoEntity } from "src/mongo";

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
  @ApiProperty({ type: "boolean" })
  active: boolean;

  /**
   * gtm 标签
   */
  @IsOptional()
  @IsString({ each: true })
  gtmLabels?: string[];

  /**
   * 积分余额
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pointsBalance?: number;

  /**
   * pal ID
   */
  @IsOptional()
  @IsString()
  palId?: string;
}

export class PalAppMembership extends IntersectionType(
  PalAppMembershipDoc,
  MongoEntity,
) {
  static transToInstance(membership: Membership) {
    if (!membership) return null;
    const palappMembership = new PalAppMembership();
    palappMembership.active = membership.active;
    palappMembership.createAt = membership.createAt;
    palappMembership.createBy = membership.createBy;
    palappMembership.expireAt = membership.expireAt;
    palappMembership.gtmLabels = membership.gtmLabels;
    palappMembership.id = membership.id;
    palappMembership.uid = membership.uid;
    palappMembership.updateAt = membership.updateAt;
    palappMembership.updateBy = membership.updateBy;
    palappMembership.pointsBalance = membership.pointBalance;
    palappMembership.palId = membership.palId;
    return removeUndefinedProperties(palappMembership);
  }
}
