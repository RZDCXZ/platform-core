import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { LabelDoc } from "../entities/label.entity";
// eslint-disable-next-line import/order -- ignore next line
import { UpdateLabelDto } from "./update-label.dto";

const sortParams = getSortParams(LabelDoc);

export class ListLabelQuery extends IntersectionType(
  PickType(UpdateLabelDto, ["name", "color"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 描述 模糊查询
   */
  @IsOptional()
  @IsString()
  "description_like"?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
