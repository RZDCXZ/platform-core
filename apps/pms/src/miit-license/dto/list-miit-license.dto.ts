import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { MIITLicenseDoc } from "../entities/miit-license.entity";

const sortParams = getSortParams(MIITLicenseDoc);

export class ListMIITLicenseQuery extends IntersectionType(
  PartialType(
    PickType(MIITLicenseDoc, ["imei", "licenseNumber", "model"] as const),
  ),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * IMEI fuzzy search
   */
  @IsOptional()
  @IsString()
  "imei_like"?: string;

  /**
   * License number fuzzy search
   */
  @IsOptional()
  @IsString()
  "licenseNumber_like"?: string;

  /**
   * Model fuzzy search
   */
  @IsOptional()
  @IsString()
  "model_like"?: string;

  /**
   * Sort parameters
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
