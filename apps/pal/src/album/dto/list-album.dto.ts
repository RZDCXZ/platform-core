import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateAlbumDto } from "./update-album.dto";
import { AlbumDoc } from "../entities/album.entity";

const sortParams = getSortParams(AlbumDoc);
export class ListAlbumQuery extends IntersectionType(
  PickType(UpdateAlbumDto, ["title", "description", "labelIds"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 描述 模糊查询
   */
  @IsOptional()
  @IsString()
  description_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
