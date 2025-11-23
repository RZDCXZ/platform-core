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

import { errCodes } from "src/common";

import { CreatePlaylistDto } from "./dto/create-playlist.dto";
import { ListPlaylistQuery } from "./dto/list-playlist.dto";
import { UpdatePlaylistDto } from "./dto/update-playlist.dto";
import { Playlist } from "./entities/playlist.entity";
import { PlaylistService } from "./playlist.service";

@ApiTags("playlists")
@ApiBearerAuth()
@Controller("playlists")
export class PlaylistController {
  constructor(private readonly playlistService: PlaylistService) {}

  /**
   * Create Playlist
   */
  @ApiOperation({ operationId: "createPlaylist" })
  @ApiCreatedResponse({
    description: "The playlist has been successfully created.",
    type: Playlist,
  })
  @Post()
  create(@Body() createDto: CreatePlaylistDto) {
    return this.playlistService.create(createDto);
  }

  /**
   * List Playlists
   */
  @ApiOperation({ operationId: "listPlaylists" })
  @ApiOkResponse({
    description: "A paged array of playlist.",
    type: [Playlist],
  })
  @Get()
  async list(@Query() query: ListPlaylistQuery, @Res() res: Response) {
    const data = await this.playlistService.list(query);

    if (query._count) {
      const count = await this.playlistService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find Playlist by id
   */
  @ApiOperation({ operationId: "getPlaylist" })
  @ApiOkResponse({
    description: "The Playlist with expected id.",
    type: Playlist,
  })
  @Get(":playlistId")
  async get(@Param("playlistId") playlistId: string) {
    const playlist = await this.playlistService.get(playlistId);
    if (!playlist)
      throw new NotFoundException({
        code: errCodes.PLAYLIST_NOT_FOUND,
        message: `Playlist ${playlistId} not found.`,
        details: [
          {
            field: "playlistId",
            message: `Playlist ${playlistId} not found.`,
          },
        ],
      });
    return playlist;
  }

  /**
   * Update Playlist
   */
  @ApiOperation({ operationId: "updatePlaylist" })
  @ApiOkResponse({
    description: "The Playlist updated.",
    type: Playlist,
  })
  @Patch(":playlistId")
  async update(
    @Param("playlistId") playlistId: string,
    @Body() updateDto: UpdatePlaylistDto,
  ) {
    const playlist = await this.playlistService.update(playlistId, updateDto);
    if (!playlist)
      throw new NotFoundException({
        code: errCodes.PLAYLIST_NOT_FOUND,
        message: `Playlist ${playlistId} not found.`,
        details: [
          {
            field: "playlistId",
            message: `Playlist ${playlistId} not found.`,
          },
        ],
      });
    return playlist;
  }

  /**
   * Delete Playlist
   */
  @ApiOperation({ operationId: "deletePlaylist" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":playlistId")
  async delete(@Param("playlistId") playlistId: string) {
    await this.playlistService.delete(playlistId);
  }
}
