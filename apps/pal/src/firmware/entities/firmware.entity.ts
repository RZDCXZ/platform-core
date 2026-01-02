import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { FirmwareBaseDoc } from "@repo/shared-module/firmware/entities/firmware.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

/**
 * 固件
 */
@Schema()
@SortFields(["version"])
export class FirmwareDoc extends FirmwareBaseDoc {}

export const FirmwareSchema = helper(SchemaFactory.createForClass(FirmwareDoc));

export class Firmware extends IntersectionType(FirmwareDoc, MongoEntity) {}

export type FirmwareDocument = Firmware & Document;

FirmwareSchema.index(
  {
    depot: 1,
    version: 1,
  },
  {
    unique: true,
  },
);
