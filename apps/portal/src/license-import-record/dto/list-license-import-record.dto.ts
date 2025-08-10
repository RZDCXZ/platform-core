import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

const sortParams = getSortParams({});

export class ListLicenseImportRecordQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 合作伙伴id
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "partnerId" })
  @ApiProperty({ name: "partnerId" })
  "partner"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
