import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Podcast, PodcastSchema } from "./entities/podcast.entity";
import { PodcastController } from "./podcast.controller";
import { PodcastService } from "./podcast.service";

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
