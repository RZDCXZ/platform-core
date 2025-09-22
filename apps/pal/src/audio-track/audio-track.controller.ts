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
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { Response } from "express";

import { errCodes } from "src/common";

import { AudioTrackService } from "./audio-track.service";
import { CreateAudioTrackDto } from "./dto/create-audio-track.dto";
import { ListAudioTrackQuery } from "./dto/list-audio-track.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateAudioTrackDto } from "./dto/update-audio-track.dto";
import { AudioTrack } from "./entities/audio-track.entity";

@ApiTags("audio-tracks")
@ApiBearerAuth()
@Controller("audio-tracks")
@UseInterceptors(ByWhoInterceptor)
export class AudioTrackController {
  constructor(private readonly audioTrackService: AudioTrackService) {}

  /**
   * Create audioTrack
   */
  @ApiOperation({ operationId: "createAudioTrack" })
  @ApiCreatedResponse({
    description: "The audioTrack has been successfully created.",
    type: AudioTrack,
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(@Body() createAudioTrackDto: CreateAudioTrackDto) {
    return this.audioTrackService.create(createAudioTrackDto);
  }

  /**
   * List audioTracks
   */
  @ApiOperation({ operationId: "listAudioTracks" })
  @ApiOkResponse({
    description: "A paged array of audioTrack.",
    type: [AudioTrack],
  })
  @Get()
  async list(@Query() query: ListAudioTrackQuery, @Res() res: Response) {
    const data = await this.audioTrackService.list(query);

    if (query._count) {
      const count = await this.audioTrackService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get suggested tags
   */
  @ApiOperation({ operationId: "suggestTags" })
  @ApiOkResponse({
    description: "Get suggested tags list.",
    type: [String],
  })
  @Get("@suggestTags")
  async suggestTags(@Query() queryDto: SuggestTagsDto, @Res() res: Response) {
    const tags = await this.audioTrackService.suggestTags(queryDto);

    if (queryDto._count) {
      const totalCount =
        await this.audioTrackService.countSuggestTags(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(tags);
    } else {
      res.json(tags);
    }
  }

  /**
   * Find audioTrack by id
   */
  @ApiOperation({ operationId: "getAudioTrack" })
  @ApiOkResponse({
    description: "The audioTrack with expected id.",
    type: AudioTrack,
  })
  @Get(":audioTrackId")
  async get(@Param("audioTrackId") audioTrackId: string) {
    const audioTrack = await this.audioTrackService.get(audioTrackId);
    if (!audioTrack) {
      throw new NotFoundException({
        code: errCodes.AUDIO_TRACK_NOT_FOUND,
        message: `AudioTrack ${audioTrackId} not found.`,
        details: [
          {
            field: "audioTrackId",
            message: `AudioTrack ${audioTrackId} not found.`,
          },
        ],
      });
    }
    return audioTrack;
  }

  /**
   * Update audioTrack
   */
  @ApiOperation({ operationId: "updateAudioTrack" })
  @ApiOkResponse({
    description: "The audioTrack updated.",
    type: AudioTrack,
  })
  @Patch(":audioTrackId")
  async update(
    @Param("audioTrackId") audioTrackId: string,
    @Body() updateAudioTrackDto: UpdateAudioTrackDto,
  ) {
    const audioTrack = await this.audioTrackService.update(
      audioTrackId,
      updateAudioTrackDto,
    );
    if (!audioTrack) {
      throw new NotFoundException({
        code: errCodes.AUDIO_TRACK_NOT_FOUND,
        message: `AudioTrack ${audioTrackId} not found.`,
        details: [
          {
            field: "audioTrackId",
            message: `AudioTrack ${audioTrackId} not found.`,
          },
        ],
      });
    }
    return audioTrack;
  }

  /**
   * Delete audioTrack
   */
  @ApiOperation({ operationId: "deleteAudioTrack" })
  @ApiNoContentResponse({
    description: "No content.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":audioTrackId")
  async delete(@Param("audioTrackId") audioTrackId: string) {
    await this.audioTrackService.remove(audioTrackId);
  }
}
