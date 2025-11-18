import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";
import { PlaylistDoc } from "src/playlist/entities/playlist.entity";

import { UpdatePlaylistDto } from "./update-playlist.dto";

const sortParams = getSortParams(PlaylistDoc);
export class ListPlaylistQuery extends IntersectionType(
  OmitType(UpdatePlaylistDto, [
    "userId",
    "playbackDuration",
    "stopPlayDeadline",
    "album",
    "audioTrack",
    "virtualDevice",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按userId筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "按userId筛选",
    required: false,
  })
  userId?: string[];

  /**
   * 按albumId筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Expose({ name: "albumId" })
  @ApiProperty({
    type: [String],
    description: "按albumId筛选",
    required: false,
    name: "albumId",
  })
  album?: string[];

  /**
   * 按audioTrackId筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Expose({ name: "audioTrackId" })
  @ApiProperty({
    type: [String],
    description: "按audioTrackId筛选",
    required: false,
    name: "audioTrackId",
  })
  audioTrack?: string[];

  /**
   * 按virtualDeviceId筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Expose({ name: "virtualDeviceId" })
  @ApiProperty({
    type: [String],
    description: "按virtualDeviceId筛选",
    required: false,
    name: "virtualDeviceId",
  })
  virtualDevice?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
