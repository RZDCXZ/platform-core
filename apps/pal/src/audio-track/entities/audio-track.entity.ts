import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { AudioTrackBaseDoc } from "@repo/shared-module/audio-track/entities/audio-track.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

/**
 * 音轨实体
 */
@Schema()
export class AudioTrackDoc extends AudioTrackBaseDoc {}

export const AudioTrackSchema = helper(
  SchemaFactory.createForClass(AudioTrackDoc),
);

export class AudioTrack extends IntersectionType(AudioTrackDoc, MongoEntity) {}

export type AudioTrackDocument = AudioTrack & Document;
