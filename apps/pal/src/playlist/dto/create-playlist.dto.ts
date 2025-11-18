import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { PlaylistDoc } from "../entities/playlist.entity";

export class CreatePlaylistDto extends OmitType(PlaylistDoc, [
  "virtualDevice",
  "album",
  "audioTrack",
] as const) {
  /**
   * 虚拟设备 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "virtualDeviceId" })
  @ApiProperty({ name: "virtualDeviceId" })
  virtualDevice: string;

  /**
   * 专辑 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "albumId" })
  @ApiProperty({ name: "albumId" })
  album: string;

  /**
   * 歌曲 ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "audioTrackId" })
  @ApiProperty({ name: "audioTrackId" })
  audioTrack: string;
}
