import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class SupplierDoc {
  /**
   * 名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  name: string;
}

export const SupplierSchema = helper(SchemaFactory.createForClass(SupplierDoc));
export class Supplier extends IntersectionType(SupplierDoc, MongoEntity) {}
export type SupplierDocument = Supplier & Document;
