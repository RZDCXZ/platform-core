import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsDefined,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { IsNonPrimitiveArray } from "@repo/shared-module/common/validate";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BomItem, BomItemSchema } from "./bom-item.entity";
import { MaterialResource, MaterialResourceSchema } from "./resource.entity";

export enum MaterialType {
  /**
   * 商品成品
   */
  FG = "FG",
  /**
   * 电子器件
   */
  EC = "EC",
  /**
   * 毛绒材料
   */
  FT = "FT",
  /**
   * 装饰配件
   */
  DA = "DA",
  /**
   * 电池电源
   */
  BP = "BP",
  /**
   * 组装部件
   */
  AP = "AP",
  /**
   * 包装材料
   */
  PM = "PM",
  /**
   * 产品文档
   */
  PD = "PD",
  /**
   * 未指定
   */
  AA = "AA",
}

export enum MaterialTexture {
  /**
   * 未指定
   */
  AAA = "AAA",
  /**
   * ABS塑料
   */
  ABS = "ABS",
  /**
   * 聚酯纤维布
   */
  PES = "PES",
  /**
   * PP棉
   */
  PPC = "PPC",
  /**
   * 锂电池
   */
  LIB = "LIB",
  /**
   * 铝合金
   */
  ALM = "ALM",
  /**
   * 硅胶
   */
  SLC = "SLC",
  /**
   * 无铅涂料
   */
  NLP = "NLP",
  /**
   * 尼龙材料
   */
  NYL = "NYL",
  /**
   * PVC包装膜
   */
  PVC = "PVC",
  /**
   * 纸
   */
  PPR = "PPR",
  /**
   * 贴纸
   */
  STK = "STK",
}

export enum MaterialColor {
  /**
   * 未指定
   */
  A = "A",
  /**
   * 黑色 #000000
   */
  B = "B",
  /**
   * Red (红色) #f5222d
   */
  C = "C",
  /**
   * Volcano (橙红) #ff7a45
   */
  D = "D",
  /**
   * Orange (橙色) #fa8c16
   */
  E = "E",
  /**
   * Gold (金色) #ffc53d
   */
  F = "F",
  /**
   * Yellow (黄色) #ffec3d
   */
  G = "G",
  /**
   * Lime (草绿) #a0d911
   */
  H = "H",
  /**
   * Green (绿色) #389e0d
   */
  I = "I",
  /**
   * Cyan (青色) #13c2c2
   */
  J = "J",
  /**
   * Blue (蓝色) #0958d9
   */
  K = "K",
  /**
   * Geek Blue (科技蓝) #1d39c4
   */
  L = "L",
  /**
   * Purple (紫色) #722ed1
   */
  M = "M",
  /**
   * Magenta (洋红) #c41d7f
   */
  N = "N",
  /**
   * 白色 #ffffff
   */
  W = "W",
  /**
   * 混合色
   */
  X = "X",
}

@Schema()
export class MaterialDoc {
  /**
   * 是否归档
   */
  @IsBoolean()
  @Prop({ default: false })
  archived?: boolean;

  /**
   * 归档时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  archiveAt?: Date;

  /**
   * 物料图片
   */
  @IsOptional()
  @IsString()
  @Prop()
  picture?: string;

  /**
   * 物料名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  name: string;

  /**
   * 物料号
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  code: string;

  /**
   * 物料分类
   */
  @IsNotEmpty()
  @IsEnum(MaterialType)
  @ApiProperty({
    enum: MaterialType,
    enumName: "MaterialType",
  })
  @Prop()
  type: MaterialType;

  /**
   * 物料材质
   */
  @IsNotEmpty()
  @IsEnum(MaterialTexture)
  @ApiProperty({
    enum: MaterialTexture,
    enumName: "MaterialTexture",
  })
  @Prop()
  texture: MaterialTexture;

  /**
   * 物料颜色
   */
  @IsNotEmpty()
  @IsEnum(MaterialColor)
  @ApiProperty({
    enum: MaterialColor,
    enumName: "MaterialColor",
  })
  @Prop()
  color: MaterialColor;

  /**
   * 周次
   */
  @IsNotEmpty()
  @IsInt()
  @Max(999)
  @Min(0)
  @Prop()
  week: number;

  /**
   * 规格描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * subschema 和 nested path 区别
   * https://mongoosejs.com/docs/subdocs.html#altsyntax
   */

  /**
   * 子物料
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @IsNonPrimitiveArray()
  @Type(() => BomItem)
  @Prop({ type: [BomItemSchema] })
  bom: BomItem[];

  /**
   * 资源
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested({ each: true })
  @IsNonPrimitiveArray()
  @Type(() => MaterialResource)
  @Prop({ type: [MaterialResourceSchema] })
  resources: MaterialResource[];
}

export const MaterialSchema = helper(SchemaFactory.createForClass(MaterialDoc));
export class Material extends IntersectionType(MaterialDoc, MongoEntity) {}
export type MaterialDocument = Material & Document;

// text search index
MaterialSchema.index({
  name: "text",
  code: "text",
});

// auto populate
// MaterialSchema.plugin(autopopulate);

MaterialSchema.pre(/^find/, function (next) {
  // @ts-expect-error 历史遗留问题，暂时忽略
  if (this.options._recursed) {
    return next();
  }
  // @ts-expect-error 历史遗留问题，暂时忽略
  this.populate({
    path: "bom.material",
    options: { _recursed: true },
  });
  next();
});
