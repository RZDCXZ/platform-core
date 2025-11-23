import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { MediaAssets } from "../../common/entities/media-assets.entity";

export class AlbumAssets {
  /**
   * 封面
   */
  @IsOptional()
  @ApiProperty({
    type: MediaAssets,
    description: "封面",
    required: true,
  })
  cover!: MediaAssets;

  /**
   * 背景
   */
  @IsOptional()
  @ApiProperty({
    type: MediaAssets,
    description: "背景",
    required: false,
  })
  background?: MediaAssets;
}
