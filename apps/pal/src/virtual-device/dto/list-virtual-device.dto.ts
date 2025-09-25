import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateVirtualDeviceDto } from "./update-virtual-device.dto";
import { VirtualDeviceDoc } from "../entities/virtual-device.entity";

const sortParams = getSortParams(VirtualDeviceDoc);
export class ListVirtualDeviceQuery extends IntersectionType(
  PickType(UpdateVirtualDeviceDto, [
    "presetPromptIds",
    "characterId",
  ] as const),
  PartialType(
    PickType(VirtualDeviceDoc, [
      "gearId",
      "deviceSn",
      "uid",
      "userScope",
      "digitalId",
      "chatTopicId",
    ] as const),
  ),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 家庭成员 uid
   */
  @IsOptional()
  @IsString()
  @IsMongoId()
  "familyMembers.uid"?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
