import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Podcast, PodcastSchema } from "./entities/podcast.entity";
import { PodcastService } from "./podcast.service";
import { PodcastController } from "./podcast.controller";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Podcast.name,
        schema: PodcastSchema,
      },
    ]),
  ],
  controllers: [PodcastController],
  providers: [PodcastService],
  exports: [PodcastService],
})
export class PodcastModule {}
