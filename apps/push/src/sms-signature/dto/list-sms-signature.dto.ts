import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateSMSSignatureDto } from "./update-sms-signature.dto";

const sortParams = getSortParams({});

export class ListSMSSignatureQuery extends IntersectionType(
  PickType(UpdateSMSSignatureDto, ["project", "provider", "name"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 签名名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
