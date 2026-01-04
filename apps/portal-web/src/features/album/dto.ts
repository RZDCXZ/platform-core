import { Album as BaseAlbum } from "@haivivi/pal-sdk-ts-fetch";

import type { Album } from "./type";

export function toAlbum(album: BaseAlbum): Album {
  return {
    title: album.title,
    description: album.description,
    albumAssets: album.albumAssets,
    bgColor: album.bgColor,
    suitableAge: album.suitableAge,
    id: album.id,
    createAt: album.createAt,
    updateAt: album.updateAt,
  };
}

