import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { AgentDoc } from "../entities/agent.entity";

const sortParams = getSortParams(AgentDoc);
export class ListAgentQuery extends IntersectionType(
  PickType(AgentDoc, ["gearId"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * id
   */
  @IsOptional()
  @IsString({ each: true })
  id?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
