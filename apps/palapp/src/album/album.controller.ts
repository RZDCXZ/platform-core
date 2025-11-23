import { Controller, Get, Param, Query, Request, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Cache } from "@repo/shared-module/common/cache.decorator";
import { Response } from "express";

import { settings } from "src/config";

import { AlbumService } from "./album.service";
import { PalAppListAlbumQuery } from "./dto/list-album.dto";
import { PalAppAlbum } from "./entities/album.entity";
import { PalAppAudioTrack } from "./entities/audio-track.entity";

@ApiTags("albums")
@ApiBearerAuth()
@Controller("albums")
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}

  /**
   * List albums
   */
  @ApiOperation({ operationId: "listAlbums" })
  @ApiOkResponse({
    description: "A paged array of album.",
    type: [PalAppAlbum],
  })
  @Cache(true, settings.response.cache.ttl)
  @Get()
  async list(
    @Query() query: PalAppListAlbumQuery,
    @Request() req: RequestWithPassport,
    @Res({ passthrough: true }) res: Response,
  ) {
    const scope = req.user.ns.split("/")[0];
    const { list, count } = await this.albumService.list(query, scope);
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Find album by id
   */
  @ApiOperation({ operationId: "getAlbum" })
  @ApiOkResponse({
    description: "The album with expected id.",
    type: PalAppAlbum,
  })
  @Get(":albumId")
  async get(@Param("albumId") albumId: string) {
    return await this.albumService.get(albumId);
  }

  /**
   * List audio tracks by expected album id
   */
  @ApiOperation({ operationId: "listAudioTracks" })
  @ApiOkResponse({
    description: "A paged array of audio tracks with expected album id.",
    type: [PalAppAudioTrack],
  })
  @Get(":albumId/tracks")
  async listAudioTracks(
    @Param("albumId") albumId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { list, count } = await this.albumService.listAudioTracks(albumId);
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Find audio track by id
   */
  @ApiOperation({ operationId: "getAudioTrack" })
  @ApiOkResponse({
    description: "The audio track with expected id.",
    type: PalAppAudioTrack,
  })
  @Get(":albumId/tracks/:audioTrackId")
  async getAudioTrack(
    @Param("albumId") albumId: string,
    @Param("audioTrackId") audioTrackId: string,
  ) {
    return await this.albumService.getAudioTrack(albumId, audioTrackId);
  }
}
