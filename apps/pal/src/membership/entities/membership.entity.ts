import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { MembershipBaseDoc } from "@repo/shared-module/membership/entities/membership.entity";
import { Type } from "class-transformer";
import { IsBoolean, IsDate, IsNotEmpty } from "class-validator";
import { Document } from "mongoose";

import { dayjs } from "src/lib/dayjs";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema({
  collection: "membership",
  toJSON: {
    virtuals: true,
  },
  toObject: {
    virtuals: true,
  },
})
export class MembershipDoc extends MembershipBaseDoc {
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
  @IsBoolean()
  @ApiProperty({ type: "boolean" })
  active: boolean;
}

export const MembershipSchema = helper(
  SchemaFactory.createForClass(MembershipDoc),
);
export class Membership extends IntersectionType(MembershipDoc, MongoEntity) {}
export type MembershipDocument = Membership & Document;

MembershipSchema.virtual("expireAt").get(function (): Date {
  return new Date((this.expiryUnixSec as number) * 1000);
});

MembershipSchema.virtual("expireAt").set(function (expireAt: Date) {
  this.expiryUnixSec = Math.floor(expireAt.getTime() / 1000);
});

MembershipSchema.virtual("active").get(function (): boolean {
  return dayjs(this.expireAt as Date).isSameOrAfter(dayjs());
});

MembershipSchema.index(
  {
    palId: 1,
    userScope: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      palId: { $exists: true },
      userScope: { $exists: true },
    },
  },
);
