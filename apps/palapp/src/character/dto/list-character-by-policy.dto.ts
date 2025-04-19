import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";

import { PalAppCharacterDoc } from "../entities/character.entity";

export class PalAppListCharacterQuery extends IntersectionType(
  PartialType(PickType(PalAppCharacterDoc, ["type", "series"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  tagIds?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;
}
