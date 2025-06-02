import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import {
  ApiHideProperty,
  ApiProperty,
  IntersectionType,
} from "@nestjs/swagger";
import dayjs from "@repo/ts-utils/dayjs";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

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
export class MembershipDoc {
  @IsNotEmpty()
  @IsInt()
  @Prop()
  @ApiHideProperty()
  expiryUnixSec: number;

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
  @Prop({ unique: true })
  uid: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * pal ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  palId?: string;

  /**
   * 激活状态
   */
  @IsBoolean()
  @ApiProperty({ type: "boolean" })
  active: boolean;

  /**
   * gtm 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  gtmLabels?: string[];

  /**
   * 积分余额
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  pointBalance?: number;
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
