import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { PodBaseDoc } from "@repo/shared-module/pod/entities/pod.entity";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { VirtualDevice } from "src/virtual-device";

export { PodType } from "@repo/shared-module/pod/entities/enums";

@Schema()
export class PodDoc extends PodBaseDoc {
  /**
   * 拥有者 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  owner!: VirtualDevice;
}

export const PodSchema = helper(SchemaFactory.createForClass(PodDoc));
export class Pod extends IntersectionType(PodDoc, MongoEntity) {}
export type PodDocument = Pod & Document;

// auto populate
PodSchema.plugin(autopopulate);
