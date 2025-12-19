import type { Playlist } from "./type";
import type { Playlist as BasePlaylist } from "@haivivi/pal-sdk-ts-fetch";

export function toPlaylist(playlist: BasePlaylist): Playlist {
  return {
    userId: playlist.userId,
    playbackDuration: playlist.playbackDuration,
    playOrder: playlist.playOrder,
    id: playlist.id,
    createAt: playlist.createAt,
    updateAt: playlist.updateAt,
    createBy: playlist.createBy,
    updateBy: playlist.updateBy,
    album: playlist.album,
    audioTrack: playlist.audioTrack,
  };
}
