import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import {
  UserCheckInRecordBaseDoc,
  UserCheckInType,
} from "@repo/shared-module/user-check-in-record/entities/user-check-in-record.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export { UserCheckInType };
@Schema()
@SortFields(["checkInAt"])
export class UserCheckInRecordDoc extends UserCheckInRecordBaseDoc {}

export const UserCheckInRecordSchema = helper(
  SchemaFactory.createForClass(UserCheckInRecordDoc),
);
export class UserCheckInRecord extends IntersectionType(
  UserCheckInRecordDoc,
  MongoEntity,
) {}
export type UserCheckInRecordDocument = UserCheckInRecordDoc & Document;

UserCheckInRecordSchema.index(
  {
    userId: 1,
    type: 1,
    checkInAt: 1,
  },
  { unique: true },
);
