import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { MediaAssets } from "../../common/entities/media-assets.entity";

export class CharacterMediaAssets {
  /**
   * 头像
   */
  @IsOptional()
  @ApiProperty({
    type: MediaAssets,
    description: "头像",
    required: false,
  })
  avatar?: MediaAssets;

  /**
   * 广告头像
   */
  @IsOptional()
  @ApiProperty({
    type: MediaAssets,
    description: "广告头像",
    required: false,
  })
  advertiseAvatar?: MediaAssets;

  /**
   * 肖像
   */
  @IsOptional()
  @ApiProperty({
    type: MediaAssets,
    description: "肖像",
    required: false,
  })
  portrait?: MediaAssets;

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
