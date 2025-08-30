import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class PortalPushConfigDoc {
  /**
   * 项目 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  projectId!: string;
}

export const PortalPushConfigSchema = helper(
  SchemaFactory.createForClass(PortalPushConfigDoc),
);
export class PortalPushConfig extends IntersectionType(
  PortalPushConfigDoc,
  MongoEntity,
) {}
export type PortalPushConfigDocument = PortalPushConfig & Document;
