import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class DeviceMfrDoc {
  /**
   * 生产商名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  mfrName: string;

  /**
   * 生产商编号
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Prop({ unique: true })
  mfrNo: number;
}

export const DeviceMfrSchema = helper(
  SchemaFactory.createForClass(DeviceMfrDoc),
);
export class DeviceMfr extends IntersectionType(DeviceMfrDoc, MongoEntity) {}
export type DeviceMfrDocument = DeviceMfr & Document;
