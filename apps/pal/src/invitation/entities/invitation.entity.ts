import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum InvitationStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  REJECTED = "REJECTED",
}

@Schema()
export class InvitationDoc {
  /**
   * 邀请人ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  createBy: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  creatorScope?: string;

  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  virtualDeviceId: string;

  /**
   * 邀请码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  code: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(InvitationStatus)
  @ApiProperty({
    enum: InvitationStatus,
    enumName: "InvitationStatus",
  })
  @Prop({ default: InvitationStatus.PENDING })
  status?: InvitationStatus;

  /**
   * 邀请过期时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  expireAt: Date;
}

export const InvitationSchema = helper(
  SchemaFactory.createForClass(InvitationDoc),
);
export class Invitation extends IntersectionType(InvitationDoc, MongoEntity) {}
export type InvitationDocument = InvitationDoc & Document;
