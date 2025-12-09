import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { RedisModule } from "src/redis";
import { UserModule } from "src/user";

import { Playlist, PlaylistSchema } from "./entities/playlist.entity";
import { PlaylistController } from "./playlist.controller";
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
  ],
  controllers: [PlaylistController],
  providers: [PlaylistService],
  exports: [PlaylistService],
})
export class PlaylistModule {}
