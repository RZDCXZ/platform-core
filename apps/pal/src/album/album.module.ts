import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AlbumController } from "./album.controller";
import { AlbumService } from "./album.service";
import { Album, AlbumSchema } from "./entities/album.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Album.name,
        schema: AlbumSchema,
      },
    ]),
  ],
  controllers: [AlbumController],
  providers: [AlbumService],
  exports: [AlbumService],
})
export class AlbumModule {}
