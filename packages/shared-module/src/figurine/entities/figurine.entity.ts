import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsOptional } from "class-validator";

import { MediaAssets } from "../../common/entities/media-assets.entity";
import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

export class FigurineBaseDoc extends MongoBaseDoc {
  /**
   * 形象
   */
  @ApiProperty({
    type: MediaAssets,
    description: "形象",
    required: false,
  })
  @IsOptional()
  @Prop({ type: MediaAssets })
  figure?: MediaAssets;

  /**
   * 封面
   */
  @ApiProperty({
    type: MediaAssets,
    description: "封面",
    required: false,
  })
  @IsOptional()
  @Prop({ type: MediaAssets })
  cover?: MediaAssets;

  /**
   * 头像
   */
  @ApiProperty({
    type: MediaAssets,
    description: "头像",
    required: false,
  })
  @IsOptional()
  @Prop({ type: MediaAssets })
  avatar?: MediaAssets;
}
