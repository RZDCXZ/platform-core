import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MqttModule } from "src/mqtt";
import { RedisModule } from "src/redis";
import { UserModule } from "src/user";

import { Playlist, PlaylistSchema } from "./entities/playlist.entity";
import { PlaylistController } from "./playlist.controller";
import { PlaylistListener } from "./playlist.listener";
import { PlaylistService } from "./playlist.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Playlist.name,
        schema: PlaylistSchema,
      },
    ]),
    UserModule,
    RedisModule,
    MqttModule,
  ],
  controllers: [PlaylistController],
  providers: [PlaylistService, PlaylistListener],
  exports: [PlaylistService],
})
export class PlaylistModule {}
