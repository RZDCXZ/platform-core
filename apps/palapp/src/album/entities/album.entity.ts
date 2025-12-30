import { Album } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { AlbumBaseDoc } from "@repo/shared-module/album/entities/album.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";

import { MongoEntity } from "src/mongo";

export class PalAppAlbumDoc extends AlbumBaseDoc {}

export class PalAppAlbum extends IntersectionType(PalAppAlbumDoc, MongoEntity) {
  static transToInstance(album: Album) {
    if (!album) return null;
    const palappAlbum = new PalAppAlbum();
    palappAlbum.title = album.title;
    palappAlbum.description = album.description;
    palappAlbum.albumAssets = album.albumAssets;
    palappAlbum.id = album.id;
    palappAlbum.createAt = album.createAt;
    palappAlbum.createBy = album.createBy;
    palappAlbum.updateAt = album.updateAt;
    palappAlbum.updateBy = album.updateBy;
    palappAlbum.bgColor = album.bgColor;
    palappAlbum.suitableAge = album.suitableAge;
    palappAlbum.count = album.count;
    return removeUndefinedProperties(palappAlbum);
  }
}
