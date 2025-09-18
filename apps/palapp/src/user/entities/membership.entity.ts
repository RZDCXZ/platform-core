import { Membership } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { MembershipBaseDoc } from "@repo/shared-module/membership/entities/membership.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsDate, IsNotEmpty, IsNumber, IsOptional } from "class-validator";

import { MongoEntity } from "src/mongo";

export class PalAppMembershipDoc extends OmitType(MembershipBaseDoc, [
  "expiryUnixSec",
  "userScope",
  "pointBalance",
] as const) {
  /**
   * 会员过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  expireAt: Date;
  /**
   * 激活状态
   */
  @ApiProperty({ type: "boolean" })
  active: boolean;

  /**
   * 积分余额
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  pointsBalance?: number;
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
