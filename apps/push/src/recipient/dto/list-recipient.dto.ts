import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateRecipientDto } from "./update-recipient.dto";

const sortParams = getSortParams({});

export class ListRecipientQuery extends IntersectionType(
  PickType(UpdateRecipientDto, [
    "projectId",
    "email",
    "phone",
    "language",
    "tags",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 按userId筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  userId?: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
