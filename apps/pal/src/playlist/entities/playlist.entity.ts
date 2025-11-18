import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Album } from "src/album";
import { AudioTrack } from "src/audio-track";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { VirtualDevice } from "src/virtual-device";

export enum PlayOrder {
  LIST_REPEAT = "LIST_REPEAT",
  SINGLE_REPEAT = "SINGLE_REPEAT",
  SHUFFLE = "SHUFFLE",
}

@Schema()
export class PlaylistDoc {
  /**
   * 用户 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  userId: string;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: VirtualDevice.name,
    autopopulate: true,
  })
  virtualDevice: VirtualDevice;

  /**
   * 专辑
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Album.name,
    autopopulate: true,
  })
  album?: Album;

  /**
   * 歌曲
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: AudioTrack.name,
    autopopulate: true,
  })
  audioTrack: AudioTrack;

  /**
   * 当前播放进度（单位：秒）
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  playbackDuration: number;

  /**
   * 播放截止时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  stopPlayDeadline?: Date;

  /**
   * 播放方式
   */
  @IsOptional()
  @IsEnum(PlayOrder)
  @ApiProperty({
    enum: PlayOrder,
    enumName: "PlayOrder",
  })
  @Prop()
  playOrder?: PlayOrder;
}

export const PlaylistSchema = helper(SchemaFactory.createForClass(PlaylistDoc));
export class Playlist extends IntersectionType(PlaylistDoc, MongoEntity) {}
export type PlaylistDocument = Playlist & Document;

// auto populate
PlaylistSchema.plugin(autopopulate);

// 唯一索引
PlaylistSchema.index(
  {
    virtualDevice: 1,
    album: 1,
  },
  {
    unique: true,
  },
);
