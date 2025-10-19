import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";
import { SupplierDoc } from "src/supplier/entities/supplier.entity";

import { UpdateSupplierDto } from "./update-supplier.dto";

const sortParams = getSortParams(SupplierDoc);

export class ListSupplierQuery extends IntersectionType(
  UpdateSupplierDto,
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 名称模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
