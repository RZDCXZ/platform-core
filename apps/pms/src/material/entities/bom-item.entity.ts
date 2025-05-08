import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsMongoId, IsNotEmpty, Min } from "class-validator";

import { Material } from "./material.entity";

@Schema({ _id: false })
export class BomItemDoc {
  /**
   * 物料信息
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: "Material",
    autopopulate: true,
  })
  @ApiProperty({ type: () => Material })
  material: Material;

  /**
   * 物料数量
   */
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  @Prop()
  quantity: number;
}

export const BomItemSchema = SchemaFactory.createForClass(BomItemDoc);
export class BomItem extends BomItemDoc {}
