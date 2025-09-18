import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  PlanChannel,
  PlanPeriod,
  PlanType,
} from "@repo/shared-module/plan/entities/enums";
import {
  PlanChannelItem,
  PlanChannelItemSchema,
} from "@repo/shared-module/plan/entities/plan-channel-item.entity";
import { PlanBaseDoc } from "@repo/shared-module/plan/entities/plan.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export { PlanType, PlanPeriod, PlanChannel };

export { PlanChannelItem, PlanChannelItemSchema };

@Schema()
export class PlanDoc extends PlanBaseDoc {}

export const PlanSchema = helper(SchemaFactory.createForClass(PlanDoc));
export class Plan extends IntersectionType(PlanDoc, MongoEntity) {}
export type PlanDocument = Plan & Document;
