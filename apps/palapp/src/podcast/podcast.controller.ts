import { Controller, Get, Query, Request, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Response } from "express";
import { PalAppListPodcastQuery } from "./dto/list-podcast.dto";
import { PalAppPodcast } from "./entities/podcast.entity";
import { PodcastService } from "./podcast.service";

@ApiTags("podcasts")
@ApiBearerAuth()
@Controller("podcasts")
export class PodcastController {
  constructor(private readonly podcastService: PodcastService) {}

  /**
   * List podcasts
   */
  @ApiOperation({ operationId: "listPodcasts" })
  @ApiOkResponse({
    description: "A paged array of podcasts.",
    type: [PalAppPodcast],
  })
  @Get()
  async list(
    @Query() query: PalAppListPodcastQuery,
    @Request() req: RequestWithPassport,
    @Res() res: Response,
  ) {
    const ns = req.user.ns;
    const { count, list } = await this.podcastService.list(query, ns);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }
}
