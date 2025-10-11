import { AudioTrack as BaseType } from "@haivivi/pal-sdk-ts-fetch";

import { AudioTrack } from "./type";

export const toAudioTrack = (base: BaseType): AudioTrack => {
  return {
    id: base.id,
    createAt: base.createAt,
    updateAt: base.updateAt,
    createBy: base.createBy,
    updateBy: base.updateBy,
    title: base.title,
    url: base.url,
    description: base.description,
    artist: base.artist,
    lyrics: base.lyrics,
    genre: base.genre,
    coverUrl: base.coverUrl,
    publishTime: base.publishTime,
    albumName: base.albumName,
    durationMillisec: base.durationMillisec,
    tags: base.tags,
  };
};
