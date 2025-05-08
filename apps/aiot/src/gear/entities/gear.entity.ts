import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

@Schema()
export class GearDoc extends MongoBaseDoc {
  /**
   * 设备所属 project id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId: string;

  /**
   * 设备唯一标识
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  eid: string;

  /**
   * SN
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sn: string;

  /**
   * 设备绑定用户id
   */
  @IsOptional()
  @IsString()
  @Prop()
  bindTo?: string;

  /**
   * 自定义数据
   */
  @IsOptional()
  @IsString()
  @Prop()
  data?: string;

  /**
   * 激活IP
   */
  @IsOptional()
  @IsString()
  @Prop()
  firstSeenIp?: string;

  /**
   * 激活时间
   */
  @IsOptional()
  @Prop({
    type: Date,
    index: true,
  })
  firstSeenAt?: Date;

  /**
   * 最近活跃IP
   */
  @IsOptional()
  @IsString()
  @Prop()
  lastSeenIp?: string;

  /**
   * 最近活跃时间
   */
  @IsOptional()
  @Prop({
    type: Date,
    index: true,
  })
  lastSeenAt?: Date;

  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;
}

export const GearSchema = helper(SchemaFactory.createForClass(GearDoc));
export class Gear extends IntersectionType(GearDoc, MongoEntity) {}
export type GearDocument = Gear & Document;

GearSchema.index(
  {
    projectId: 1,
    eid: 1,
  },
  {
    unique: true,
    partialFilterExpression: { eid: { $exists: true } },
  },
);
GearSchema.index(
  {
    projectId: 1,
    sn: 1,
  },
  {
    unique: true,
    partialFilterExpression: { sn: { $exists: true } },
  },
);
GearSchema.index(
  {
    projectId: 1,
    userScope: 1,
  },
  {
    unique: false,
    partialFilterExpression: { userScope: { $exists: true } },
  },
);

export class GearSignToken {
  keyId: string;
  key: string;
  token: string;
  expiryUnixSec: number;
}
