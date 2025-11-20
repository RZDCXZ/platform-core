import { Module, forwardRef } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AccessPolicyModule } from "src/access-policy";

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
    forwardRef(() => AccessPolicyModule),
  ],
  controllers: [AlbumController],
  providers: [AlbumService],
  exports: [AlbumService],
})
export class AlbumModule {}
