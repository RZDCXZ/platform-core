import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { MediaAssets } from "../../common/entities/media-assets.entity";

export class ChatTopicMediaAssets {
  /**
   * 头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets, description: "头像", required: false })
  avatar?: MediaAssets;

  /**
   * 广告头像
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets, description: "广告头像", required: false })
  advertiseAvatar?: MediaAssets;

  /**
   * 封面
   */
  @IsOptional()
  @ApiProperty({ type: MediaAssets, description: "封面", required: false })
  cover?: MediaAssets;
}
