import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { ListUserFigurineTokenBaseQuery } from "@repo/shared-module/user-figurine-token/dto/list-user-figurine-token.dto";
import {
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppUserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

const sortParams = getSortParams(PalAppUserFigurineTokenDoc);
export class PalAppListUserFigurineTokenQuery extends IntersectionType(
    ListUserFigurineTokenBaseQuery,
    OmitType(QueryDto, ["_sort"]),
  ) {
  /**
   * 小塑像资源 ID
   */
  @IsOptional()
  @IsMongoId()
  figurineId?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
