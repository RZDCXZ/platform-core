import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import {
  IsBooleanString,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateMaterialDto } from "./update-material.dto";
import { MaterialDoc, MaterialType } from "../entities/material.entity";

const sortParams = getSortParams(MaterialDoc);

export class ListMaterialQuery extends IntersectionType(
  PickType(UpdateMaterialDto, ["name", "supplierIds"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 是否归档
   */
  @IsOptional()
  @IsBooleanString()
  archived?: boolean;

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 物料分类
   */
  @IsOptional()
  @IsEnum(MaterialType)
  @ApiProperty({
    enum: MaterialType,
    enumName: "MaterialType",
  })
  type?: MaterialType;

  /**
   * 物料号
   */
  @IsOptional()
  @IsString()
  code?: string;

  /**
   * 名称/物料号 模糊查询
   */
  @IsOptional()
  @IsString()
  q?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
