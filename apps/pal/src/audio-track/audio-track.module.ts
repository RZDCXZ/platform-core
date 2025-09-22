import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AudioTrackController } from "./audio-track.controller";
import { AudioTrackService } from "./audio-track.service";
import { AudioTrack, AudioTrackSchema } from "./entities/audio-track.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AudioTrack.name, schema: AudioTrackSchema },
    ]),
  ],
  controllers: [AudioTrackController],
  providers: [AudioTrackService],
  exports: [AudioTrackService],
})
export class AudioTrackModule {}
