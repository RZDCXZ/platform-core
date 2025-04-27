import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class MaterialResourceDoc {
  /**
   * 资源图片
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  url: string;

  /**
   * 资源文件名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;
}

export const MaterialResourceSchema = helper(
  SchemaFactory.createForClass(MaterialResourceDoc),
);
export class MaterialResource extends IntersectionType(
  MaterialResourceDoc,
  MongoEntity,
) {}
