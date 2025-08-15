import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { Asset } from "./asset.entity";

export class MediaAssets {
  /**
   * 图片
   */
  @IsOptional()
  @ApiProperty({
    type: Asset,
    description: "图片",
    required: false,
  })
  image?: Asset;

  /**
   * mp4
   */
  @IsOptional()
  @ApiProperty({
    type: Asset,
    description: "mp4",
    required: false,
  })
  mp4?: Asset;

  /**
   * riv
   */
  @IsOptional()
  @ApiProperty({
    type: Asset,
    description: "riv",
    required: false,
  })
  riv?: Asset;

  /**
   * gif
   */
  @IsOptional()
  @ApiProperty({
    type: Asset,
    description: "gif",
    required: false,
  })
  gif?: Asset;
}
