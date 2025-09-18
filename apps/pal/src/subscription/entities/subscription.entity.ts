import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  SubscriptionBaseDoc,
  SubscriptionStatus,
} from "@repo/shared-module/subscription/entities/subscription.entity";
import { IsNotEmpty } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { Plan, PlanSchema } from "src/plan";

export { SubscriptionStatus };

@Schema()
export class SubscriptionDoc extends SubscriptionBaseDoc {
  /**
   * 套餐
   */
  @IsNotEmpty()
  @Prop({ type: PlanSchema })
  plan!: Plan;
}

export const SubscriptionSchema = helper(
  SchemaFactory.createForClass(SubscriptionDoc),
);
export class Subscription extends IntersectionType(
  SubscriptionDoc,
  MongoEntity,
) {}
export type SubscriptionDocument = Subscription & Document;
