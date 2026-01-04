import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { AudioTrack } from "src/audio-track";
import { errCodes } from "src/common";

import { AlbumService } from "./album.service";
import { AddAlbumTrackDto } from "./dto/add-album-track.dto";
import { CreateAlbumDto } from "./dto/create-album.dto";
import { ListAlbumTrackQuery } from "./dto/list-album-track.dto";
import { ListAlbumQuery } from "./dto/list-album.dto";
import { UpdateAlbumDto } from "./dto/update-album.dto";
import { Album } from "./entities/album.entity";

@ApiTags("albums")
@ApiBearerAuth()
@Controller("albums")
export class AlbumController {
  constructor(private readonly albumService: AlbumService) {}

  /**
   * Create album
   */
  @ApiOperation({ operationId: "createAlbum" })
  @ApiCreatedResponse({
    description: "The album has been successfully created.",
    type: Album,
  })
  @Post()
  create(@Body() createDto: CreateAlbumDto) {
    return this.albumService.create(createDto);
  }

  /**
   * List albums
   */
  @ApiOperation({ operationId: "listAlbums" })
  @ApiOkResponse({
    description: "A paged array of albums.",
    type: [Album],
  })
  @Get()
  async list(@Query() query: ListAlbumQuery, @Res() res: Response) {
    const data = await this.albumService.list(query);

    if (query._count) {
      const count = await this.albumService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find album by id
   */
  @ApiOperation({ operationId: "getAlbum" })
  @ApiOkResponse({
    description: "The Album with expected id.",
    type: Album,
  })
  @Get(":albumId")
  async get(@Param("albumId") albumId: string) {
    const album = await this.albumService.get(albumId);
    if (!album)
      throw new NotFoundException({
        code: errCodes.ALBUM_NOT_FOUND,
        message: `Album ${albumId} not found.`,
        details: [
          {
            field: "albumId",
            message: `Album ${albumId} not found.`,
          },
        ],
      });
    return album;
  }

  /**
   * Update album
   */
  @ApiOperation({ operationId: "updateAlbum" })
  @ApiOkResponse({
    description: "The album updated.",
    type: Album,
  })
  @Patch(":albumId")
  async update(
    @Param("albumId") albumId: string,
    @Body() updateDto: UpdateAlbumDto,
  ) {
    const album = await this.albumService.update(albumId, updateDto);
    if (!album)
      throw new NotFoundException({
        code: errCodes.ALBUM_NOT_FOUND,
        message: `Album ${albumId} not found.`,
        details: [
          {
            field: "albumId",
            message: `Album ${albumId} not found.`,
          },
        ],
      });
    return album;
  }

  /**
   * Delete Album
   */
  @ApiOperation({ operationId: "deleteAlbum" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":albumId")
  async delete(@Param("albumId") albumId: string) {
    await this.albumService.delete(albumId);
  }

  /**
   * List album tracks
   */
  @ApiOperation({ operationId: "listAlbumTracks" })
  @ApiOkResponse({
    description: "Audio tracks under the album.",
    type: [AudioTrack],
  })
  @Get(":albumId/tracks")
  async listTracks(
    @Param("albumId") albumId: string,
    @Query() query: ListAlbumTrackQuery,
    @Res({ passthrough: true }) res: Response,
  ) {
    const data = await this.albumService.listTracks(albumId, query);

    if (query._count) {
      const count = await this.albumService.countTracks(albumId, query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
    return data;
  }

  /**
   * Add album track
   */
  @ApiOperation({ operationId: "addAlbumTrack" })
  @ApiOkResponse({
    description: "Audio track added to album.",
    type: AudioTrack,
  })
  @Post(":albumId/tracks/@add")
  async addTrack(
    @Param("albumId") albumId: string,
    @Body() addAlbumTrackDto: AddAlbumTrackDto,
  ) {
    return this.albumService.addTrack(albumId, addAlbumTrackDto);
  }

  /**
   * Remove album track
   */
  @ApiOperation({ operationId: "removeAlbumTrack" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":albumId/tracks/:audioTrackId")
  async removeTrack(
    @Param("albumId") albumId: string,
    @Param("audioTrackId") audioTrackId: string,
  ) {
    await this.albumService.removeTrack(albumId, audioTrackId);
  }
}
