import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, ValidateNested } from "class-validator";

import { MediaAssets } from "../../common/entities/media-assets.entity";

@Schema({ _id: false })
export class PodcastMediaAssetsDoc {
  /**
   * 封面图
   */
  @IsOptional()
  @ValidateNested()
  @Type(() => MediaAssets)
  @Prop()
  @ApiProperty({
    type: MediaAssets,
    description: "封面图",
    required: false,
  })
  cover?: MediaAssets;
}

export const PodcastMediaAssetsSchema = SchemaFactory.createForClass(
  PodcastMediaAssetsDoc,
);
export class PodcastMediaAssets extends PodcastMediaAssetsDoc {}
