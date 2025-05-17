import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDefined,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Plan } from "src/plan";

export enum DOTStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export enum DOTOperationAction {
  SUBMIT = "SUBMIT",
  APPROVE = "APPROVE",
  REJECT = "REJECT",
  REOPEN = "REOPEN",
}

@Schema({
  _id: false,
  timestamps: {
    createdAt: "createAt",
    updatedAt: false,
  },
})
export class DOTOperationItemDoc {
  /**
   * 动作
   */
  @IsNotEmpty()
  @IsEnum(DOTOperationAction)
  @ApiProperty({
    enum: DOTOperationAction,
    enumName: "DOTOperationAction",
  })
  @Prop()
  action: DOTOperationAction;

  /**
   * 操作者id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  operatorId: string;

  /**
   * 说明
   */
  @IsOptional()
  @IsString()
  @Prop()
  note?: string;
}

export const DOTOperationItemSchema =
  SchemaFactory.createForClass(DOTOperationItemDoc);
export class DOTOperationItem extends DOTOperationItemDoc {
  /**
   * Entity created at when
   */
  createAt?: Date;
}

@Schema()
export class DiscountOrderTicketDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  customerId: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  customerScope?: string;

  /**
   * 用户名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  customerName: string;

  /**
   * 设备sn
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceSn: string;

  /**
   * 套餐
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Plan.name,
    autopopulate: true,
  })
  plan: Plan;

  /**
   * 说明
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  note: string;

  @IsNotEmpty()
  @IsString({ each: true })
  @Prop()
  images: string[];

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(DOTStatus)
  @ApiProperty({
    enum: DOTStatus,
    enumName: "DOTStatus",
  })
  @Prop({ default: DOTStatus.PENDING })
  status?: DOTStatus;

  /**
   * 操作记录
   */
  @IsOptional()
  @IsDefined()
  @ValidateNested({ each: true })
  @Type(() => DOTOperationItem)
  @Prop({
    type: [DOTOperationItemSchema],
    default: [],
  })
  operations?: DOTOperationItem[];

  /**
   * 创建者
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  creatorId: string;
}

export const DiscountOrderTicketSchema = helper(
  SchemaFactory.createForClass(DiscountOrderTicketDoc),
);
export class DiscountOrderTicket extends IntersectionType(
  DiscountOrderTicketDoc,
  MongoEntity,
) {}
export type DiscountOrderTicketDocument = DiscountOrderTicketDoc & Document;

// auto populate
DiscountOrderTicketSchema.plugin(autopopulate);
