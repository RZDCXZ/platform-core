import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { AlbumController } from "./album.controller";
import { AlbumService } from "./album.service";

@Module({
  imports: [PalClientModule],
  controllers: [AlbumController],
  providers: [AlbumService],
  exports: [AlbumService],
})
export class AlbumModule {}
