import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateFirmwareDto } from "./update-firmware.dto";
import { FirmwareDoc } from "../entities/firmware.entity";

const sortParams = getSortParams(FirmwareDoc);

export class ListFirmwareQuery extends IntersectionType(
  PickType(UpdateFirmwareDto, ["depot", "version"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
