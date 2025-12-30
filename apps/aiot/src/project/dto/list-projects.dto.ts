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

import { CreateProjectDto } from "./create-project.dto";
import { ProjectDoc } from "../entities/project.entity";

const sortParams = getSortParams(ProjectDoc);
export class ListProjectsQuery extends IntersectionType(
  PartialType(PickType(CreateProjectDto, ["name", "key"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * id
   */
  @IsOptional()
  @IsString({ each: true })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * key 模糊查询
   */
  @IsOptional()
  @IsString()
  key_like?: string;

  /**
   * 关联用户 ID，用于过滤用户作为拥有者或协作者的项目
   */
  @IsOptional()
  @IsString()
  relatedUserId?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * shortId
   */
  @IsOptional()
  @IsString()
  shortId?: string;
}
