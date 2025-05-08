import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateProjectDto } from "./update-project.dto";
import { ProjectStatus } from "../entities/project.entity";

const sortParams = getSortParams({});

export class ListProjectQuery extends IntersectionType(
  PickType(UpdateProjectDto, ["projectKey", "partner", "description", "icon"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 项目名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 项目状态
   */
  @IsOptional()
  @IsEnum(ProjectStatus, { each: true })
  @ApiProperty({
    enum: ProjectStatus,
    enumName: "ProjectStatus",
    isArray: true,
  })
  status?: ProjectStatus[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
