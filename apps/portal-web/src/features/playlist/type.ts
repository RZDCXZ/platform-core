import type { Album } from "../album";
import type { AudioTrack } from "../audio-track";

export type PlayOrder = "LIST_REPEAT" | "SINGLE_REPEAT" | "SHUFFLE";

export interface Playlist {
  userId: string;
  playbackDuration: number;
  playOrder?: PlayOrder;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  album: Album;
  audioTrack?: AudioTrack;
}
