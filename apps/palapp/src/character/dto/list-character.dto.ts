import {
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsBooleanString, IsMongoId, IsOptional } from "class-validator";

import { DigitalContentsQuery } from "src/common/digital-contents-query";

import { PalAppCharacterDoc } from "../entities/character.entity";

export class PalAppListCharacterQuery extends IntersectionType(
  PartialType(PickType(PalAppCharacterDoc, ["type", "series"] as const)),
  OmitType(DigitalContentsQuery, ["_sort"]),
) {
  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceId?: string;

  /**
   * 是否是小塑像
   */
  @IsOptional()
  @IsBooleanString()
  figurine?: boolean;
}
