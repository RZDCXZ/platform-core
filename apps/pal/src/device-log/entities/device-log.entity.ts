import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { DeviceLogBaseDoc } from "@repo/shared-module/device-log/entities/device-log.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export const DEVICE_LOG_INDEX = ["source", "type", "userId", "createAt"];

export {
  DeviceLogSource,
  DeviceLogType,
} from "@repo/shared-module/device-log/entities/enums";

export {
  Moderation,
  ModerationDoc,
  ModerationSchema,
} from "@repo/shared-module/device-log/entities/moderation.entity";

@Schema()
export class DeviceLogDoc extends DeviceLogBaseDoc {}

export const DeviceLogSchema = helper(
  SchemaFactory.createForClass(DeviceLogDoc),
);
export class DeviceLog extends IntersectionType(DeviceLogDoc, MongoEntity) {}
export type DeviceLogDocument = DeviceLog & Document;

DeviceLogSchema.index({
  source: 1,
  type: 1,
  userId: 1,
  createAt: -1,
  updateAt: -1,
});
DeviceLogSchema.index({
  createAt: -1,
  updateAt: -1,
});
DeviceLogSchema.index({
  userId: 1,
  virtualDeviceIds: 1,
  createAt: -1,
  updateAt: -1,
});

DeviceLogSchema.index({
  virtualDeviceIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
DeviceLogSchema.index({
  gearIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
DeviceLogSchema.index({
  userIds: 1,
  type: 1,
  createAt: 1,
  updateAt: 1,
});
