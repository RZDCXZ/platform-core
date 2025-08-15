import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { PodcastController } from "./podcast.controller";
import { PodcastService } from "./podcast.service";

@Module({
  imports: [PalClientModule],
  controllers: [PodcastController],
  providers: [PodcastService],
  exports: [PodcastService],
})
export class PodcastModule {}
