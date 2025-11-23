import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from "class-validator";

import { MongoBaseDoc } from "../../common/mongo/mongo.entity";

export enum PlayOrder {
  LIST_REPEAT = "LIST_REPEAT",
  SINGLE_REPEAT = "SINGLE_REPEAT",
  SHUFFLE = "SHUFFLE",
}

@Schema()
export class PlaylistBaseDoc extends MongoBaseDoc {
  /**
   * 用户 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户 ID",
    required: true,
  })
  userId!: string;

  /**
   * 当前播放进度（单位：秒）
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  @ApiProperty({
    type: Number,
    description: "当前播放进度（单位：秒）",
    required: true,
  })
  playbackDuration!: number;

  /**
   * 播放方式
   */
  @IsOptional()
  @IsEnum(PlayOrder)
  @ApiProperty({
    enum: PlayOrder,
    enumName: "PlayOrder",
    required: false,
  })
  @Prop()
  playOrder?: PlayOrder;
}
