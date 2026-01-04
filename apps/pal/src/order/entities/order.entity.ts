import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  OrderBaseDoc,
  OrderStatus,
} from "@repo/shared-module/order/entities/order.entity";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Plan, PlanSchema } from "src/plan";

export { OrderStatus };

@Schema()
export class OrderDoc extends OrderBaseDoc {
  /**
   * 用户id
   */
  @IsOptional()
  @IsString()
  @Prop()
  uid: string;

  /**
   * 套餐
   */
  @IsNotEmpty()
  @Prop({ type: PlanSchema })
  plan: Plan;
}

export const OrderSchema = helper(SchemaFactory.createForClass(OrderDoc));
export class Order extends IntersectionType(OrderDoc, MongoEntity) {}
export type OrderDocument = Order & Document;
