import { AudioTrack } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { AudioTrackBaseDoc } from "@repo/shared-module/audio-track/entities/audio-track.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";

import { MongoEntity } from "src/mongo";

export class PalAppAudioTrackDoc extends AudioTrackBaseDoc {}

export class PalAppAudioTrack extends IntersectionType(
  PalAppAudioTrackDoc,
  MongoEntity,
) {
  static transToInstance(audioTrack: AudioTrack) {
    if (!audioTrack) return null;
    const palappAudioTrack = new PalAppAudioTrack();
    palappAudioTrack.albumName = audioTrack.albumName;
    palappAudioTrack.artist = audioTrack.artist;
    palappAudioTrack.coverUrl = audioTrack.coverUrl;
    palappAudioTrack.createAt = audioTrack.createAt;
    palappAudioTrack.createBy = audioTrack.createBy;
    palappAudioTrack.description = audioTrack.description;
    palappAudioTrack.durationMillisec = audioTrack.durationMillisec;
    palappAudioTrack.genre = audioTrack.genre;
    palappAudioTrack.id = audioTrack.id;
    palappAudioTrack.lyrics = audioTrack.lyrics;
    palappAudioTrack.publishTime = audioTrack.publishTime;
    palappAudioTrack.tags = audioTrack.tags;
    palappAudioTrack.title = audioTrack.title;
    palappAudioTrack.updateAt = audioTrack.updateAt;
    palappAudioTrack.updateBy = audioTrack.updateBy;
    palappAudioTrack.url = audioTrack.url;
    return removeUndefinedProperties(palappAudioTrack);
  }
}
