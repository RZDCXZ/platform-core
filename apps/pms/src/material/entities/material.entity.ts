import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsNonPrimitiveArray } from "@repo/shared-module/common/validate";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsDefined,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  registerDecorator,
  Validate,
  ValidateNested,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import {
  MongoBaseDocWithSoftDelete,
  MongoEntityWithSoftDelete,
} from "src/mongo";
import { Supplier } from "src/supplier/entities/supplier.entity";

import { BomItem, BomItemSchema } from "./bom-item.entity";
import { MaterialResource, MaterialResourceSchema } from "./resource.entity";

const CodeRegex = /^(\d{8}|\d{8}[A-Z])$/;

/**
 * 物料类别
 * enum规则: [大类(两位英文字母)]_[小类] = [代号]
 * 大类规则:
 * 1.PT:整机及半成品
 * 2.ST:结构料
 * 3.EC:电子料
 * 4.PA:包装料
 * 5.CO:耗材
 */
export enum MaterialType {
  /**
   * 整机及半成品:整机（含包装）
   */
  PT_PRODUCT_WITH_PACKAGING = "1101",
  /**
   * 整机及半成品:整机（非包装裸机）
   */
  PT_PRODUCT_WITHOUT_PACKAGING = "1201",
  /**
   * 整机及半成品:半成品（内部组件）
   */
  PT_COMPONENT = "1301",
  /**
   * 整机及半成品:Dummy-Set
   */
  PT_DUMMY_SET = "1401",
  /**
   * 结构料:硬胶件
   */
  ST_HARD_PLASTIC = "2101",
  /**
   * 结构料:软胶件
   */
  ST_SOFT_RUBBER = "2102",
  /**
   * 结构料:双射件
   */
  ST_TWO_SHOT = "2103",
  /**
   * 结构料:Insert件
   */
  ST_INSERT = "2104",
  /**
   * 结构料:冲压件
   */
  ST_STAMPED = "2201",
  /**
   * 结构料:机加件
   */
  ST_MACHINED = "2202",
  /**
   * 结构料:压铸件
   */
  ST_DIE_CAST = "2203",
  /**
   * 结构料:木质类
   */
  ST_WOODEN = "2301",
  /**
   * 结构料:玻璃陶瓷类
   */
  ST_GLASS_CERAMIC = "2302",
  /**
   * 结构料:皮草布艺类
   */
  ST_LEATHER_FABRIC = "2303",
  /**
   * 结构料:纸质类
   */
  ST_PAPER = "2304",
  /**
   * 结构料:辅料（泡棉双面胶等）
   */
  ST_AUXILIARY_MATERIALS = "2401",
  /**
   * 结构料:紧固件类
   */
  ST_FASTENERS = "2501",
  /**
   * 电子料:PCBA
   */
  EC_PCBA = "3101",
  /**
   * 电子料:PCB
   */
  EC_PCB = "3102",
  /**
   * 电子料:芯片
   */
  EC_CHIP = "3103",
  /**
   * 电子料:模组
   */
  EC_MODULE = "3104",
  /**
   * 电子料:摄像头类
   */
  EC_CAMERA = "3105",
  /**
   * 电子料:电阻
   */
  EC_RESISTOR = "3201",
  /**
   * 电子料:电容
   */
  EC_CAPACITOR = "3202",
  /**
   * 电子料:电感
   */
  EC_INDUCTOR = "3203",
  /**
   * 电子料:二极管类
   */
  EC_DIODE = "3204",
  /**
   * 电子料:三极管类
   */
  EC_TRANSISTOR = "3205",
  /**
   * 电子料:连接器类
   */
  EC_CONNECTOR = "3301",
  /**
   * 电子料:传感器类
   */
  EC_SENSOR = "3302",
  /**
   * 电子料:开关按键类
   */
  EC_SWITCH = "3303",
  /**
   * 电子料:显示屏类
   */
  EC_DISPLAY = "3304",
  /**
   * 电子料:电机类
   */
  EC_MOTOR = "3305",
  /**
   * 电子料:Speaker, Mic
   */
  EC_SPEAKER = "3306",
  /**
   * 电子料:天线类
   */
  EC_ANTENNA = "3307",
  /**
   * 电子料:电池
   */
  EC_BATTERY = "3401",
  /**
   * 电子料:整机内导线
   */
  EC_INTERNAL_WIRE = "3501",
  /**
   * 包装料:包材
   */
  PA_PACKAGE = "4101",
  /**
   * 包装料:说明书类
   */
  PA_MANUAL = "4102",
  /**
   * 包装料:标签类
   */
  PA_LABEL = "4103",
  /**
   * 包装料:附件类
   */
  PA_ACCESSORY = "4104",
  /**
   * 耗材:耗材
   */
  CO_CONSUMABLE = "5101",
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

// 验证物料号是否符合已知物料类型
@ValidatorConstraint({ name: "materialCodeCheck", async: false })
class MaterialCodeValidator implements ValidatorConstraintInterface {
  validate(code: string) {
    if (code) {
      const category = code.slice(0, 4);
      return Object.values(MaterialType).includes(category as MaterialType);
    }
  }

  defaultMessage() {
    return "Field code does not match any known Material Type";
  }
}
// 验证物料号和物料类型是否匹配
@ValidatorConstraint({ name: "CodeMatchesType", async: false })
class CodeMatchesTypeConstraint implements ValidatorConstraintInterface {
  validate(_value: any, args: ValidationArguments) {
    const dto = args.object as MaterialDoc;
    const { code, type } = dto;
    if (!code || !type) return true; // 没有 code 就跳过校验
    return code.slice(0, 4) === type;
  }

  defaultMessage() {
    return "Field code with field type does not match";
  }
}

function CodeMatchesType(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: "CodeMatchesType",
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: CodeMatchesTypeConstraint,
    });
  };
}

@Schema()
export class MaterialDoc extends MongoBaseDocWithSoftDelete {
  /**
   * 是否归档
   */
  @IsOptional()
  @IsBooleanString()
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
  @Matches(CodeRegex, {
    message:
      "Field code must be 8 digits or 8 digits followed by an uppercase letter.",
  })
  @Validate(MaterialCodeValidator)
  @CodeMatchesType()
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
  @IsOptional()
  @IsEnum(MaterialTexture)
  @ApiProperty({
    enum: MaterialTexture,
    enumName: "MaterialTexture",
  })
  @Prop()
  texture?: MaterialTexture | null;

  /**
   * 物料颜色
   */
  @IsOptional()
  @IsEnum(MaterialColor)
  @ApiProperty({
    enum: MaterialColor,
    enumName: "MaterialColor",
  })
  @Prop()
  color?: MaterialColor | null;

  /**
   * 周次日期
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  week?: Date;

  /**
   * 规格描述
   */
  @IsOptional()
  @IsString()
  @Prop()
  description?: string;

  /**
   * 备注
   */
  @IsOptional()
  @IsString()
  @Prop()
  remark?: string;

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

  /**
   * supplier
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Supplier.name,
        autopopulate: true,
      },
    ],
  })
  suppliers?: Supplier[];
}

export const MaterialSchema = helper(SchemaFactory.createForClass(MaterialDoc));
export class Material extends IntersectionType(
  MaterialDoc,
  MongoEntityWithSoftDelete,
) {}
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
  }).populate({
    path: "suppliers",
    options: { _recursed: true },
  });
  next();
});
