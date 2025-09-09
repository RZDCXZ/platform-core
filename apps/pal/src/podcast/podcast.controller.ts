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
  ApiExtraModels,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  getSchemaPath,
} from "@nestjs/swagger";
import { DateTimeRange } from "@repo/shared-module/common/entities/datetime-range.entity";
import { Response } from "express";

import { errCodes } from "src/common";

import { CreatePodcastDto } from "./dto/create-podcast.dto";
import { ListPodcastQuery } from "./dto/list-podcast.dto";
import { UpdatePodcastDto } from "./dto/update-podcast.dto";
import { Podcast } from "./entities/podcast.entity";
import { PodcastService } from "./podcast.service";

@ApiTags("podcasts")
@ApiBearerAuth()
@Controller("podcasts")
export class PodcastController {
  constructor(private readonly podcastService: PodcastService) {}

  /**
   * Create podcast
   */
  @ApiOperation({ operationId: "createPodcast" })
  @ApiCreatedResponse({
    description: "The podcast has been successfully created.",
    type: Podcast,
  })
  @Post()
  create(@Body() createDto: CreatePodcastDto) {
    return this.podcastService.create(createDto);
  }

  /**
   * List podcasts
   */
  @ApiOperation({ operationId: "listPodcasts" })
  @ApiOkResponse({
    description: "A paged array of podcasts.",
    type: [Podcast],
  })
  @ApiExtraModels(DateTimeRange)
  @ApiQuery({
    name: "openTime",
    required: false,
    style: "deepObject",
    explode: true,
    schema: { $ref: getSchemaPath(DateTimeRange) },
  })
  @Get()
  async list(@Query() query: ListPodcastQuery, @Res() res: Response) {
    const data = await this.podcastService.list(query);

    if (query._count) {
      const count = await this.podcastService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find podcast by id
   */
  @ApiOperation({ operationId: "getPodcast" })
  @ApiOkResponse({
    description: "The Podcast with expected id.",
    type: Podcast,
  })
  @Get(":podcastId")
  async get(@Param("podcastId") podcastId: string) {
    const podcast = await this.podcastService.get(podcastId);
    if (!podcast)
      throw new NotFoundException({
        code: errCodes.PODCAST_NOT_FOUND,
        message: `Podcast ${podcastId} not found.`,
        details: [
          {
            field: "podcastId",
            message: `Podcast ${podcastId} not found.`,
          },
        ],
      });
    return podcast;
  }

  /**
   * Update podcast
   */
  @ApiOperation({ operationId: "updatePodcast" })
  @ApiOkResponse({
    description: "The podcast updated.",
    type: Podcast,
  })
  @Patch(":podcastId")
  async update(
    @Param("podcastId") podcastId: string,
    @Body() updateDto: UpdatePodcastDto,
  ) {
    const podcast = await this.podcastService.update(podcastId, updateDto);
    if (!podcast)
      throw new NotFoundException({
        code: errCodes.PODCAST_NOT_FOUND,
        message: `Podcast ${podcastId} not found.`,
        details: [
          {
            field: "podcastId",
            message: `Podcast ${podcastId} not found.`,
          },
        ],
      });
    return podcast;
  }

  /**
   * Delete Podcast
   */
  @ApiOperation({ operationId: "deletePodcast" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":podcastId")
  async delete(@Param("podcastId") podcastId: string) {
    await this.podcastService.delete(podcastId);
  }
  /**
   * switchTunedLLM
   */
  @ApiOperation({ operationId: "podcastSwitchTunedLLM" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":podcastId/@switchTunedLLM")
  async switchTunedLLM(@Param("podcastId") podcastId: string) {
    await this.podcastService.switchTunedLLM(podcastId);
  }
}
