import { Playlist, PlayOrder as TypeofPlayOrder } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { PlaylistBaseDoc, PlayOrder } from "@repo/shared-module/playlist/entities/playlist";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from "class-validator";

import { PalAppAlbum } from "src/album/entities/album.entity";
import { PalAppAudioTrack } from "src/album/entities/audio-track.entity";
import { MongoEntity } from "src/mongo";

import { PalAppVirtualDevice } from "./virtual-device.entity";

export class PlaylistDoc extends OmitType(PlaylistBaseDoc, ["playOrder"] as const) {
  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppVirtualDevice)
  virtualDevice: PalAppVirtualDevice;

  /**
   * 专辑
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppAlbum)
  album: PalAppAlbum;

  /**
   * 歌曲
   */
  @IsOptional()
  @IsMongoId()
  @Type(() => PalAppAudioTrack)
  audioTrack?: PalAppAudioTrack;

  /**
   * 播放方式
   */
  @IsOptional()
  @IsEnum(PlayOrder)
  @ApiProperty({
    enum: PlayOrder,
    enumName: "PlayOrder",
  })
  playOrder?: TypeofPlayOrder;
}

export class PalAppPlaylist extends IntersectionType(PlaylistDoc, MongoEntity) {
  static transToInstance(playlist: Playlist) {
    if (!playlist) return null;

    const palAppPlaylist = new PalAppPlaylist();
    palAppPlaylist.id = playlist.id;
    palAppPlaylist.userId = playlist.userId;
    palAppPlaylist.playbackDuration = playlist.playbackDuration;
    palAppPlaylist.playOrder = playlist.playOrder;
    palAppPlaylist.createAt = playlist.createAt;
    palAppPlaylist.virtualDevice = PalAppVirtualDevice.transToInstance(
      playlist.virtualDevice,
    );
    palAppPlaylist.album = PalAppAlbum.transToInstance(playlist.album);
    palAppPlaylist.audioTrack = playlist.audioTrack
      ? PalAppAudioTrack.transToInstance(playlist.audioTrack)
      : undefined;

    return removeUndefinedProperties(palAppPlaylist);
  }
}
