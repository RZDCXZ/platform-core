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

import { AudioTrackDoc } from "../entities/audio-track.entity";

const sortParams = getSortParams(AudioTrackDoc);

export class ListAudioTrackQuery extends IntersectionType(
  PartialType(
    PickType(AudioTrackDoc, [
      "title",
      "description",
      "artist",
      "genre",
      "albumName",
      "tags",
    ] as const),
  ),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 歌曲标题模糊搜索
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 作者模糊搜索
   */
  @IsOptional()
  @IsString()
  artist_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
