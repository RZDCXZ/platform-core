import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdatePartnerDto } from "./update-partner.dto";

const sortParams = getSortParams({});
export class ListPartnerQuery extends IntersectionType(
  PickType(UpdatePartnerDto, [
    "name",
    "contactName",
    "fullName",
    "loginEmailDomain",
    "loginNsKey",
    "contactNum",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 全名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 描述 模糊查询
   */
  @IsOptional()
  @IsString()
  "fullName_like"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
