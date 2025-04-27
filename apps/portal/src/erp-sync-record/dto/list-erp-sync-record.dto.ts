import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

const sortParams = getSortParams({});

export class ListERPSyncRecordQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 合作伙伴id
   */
  @IsOptional()
  @IsMongoId()
  "partnerId"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
