import {
  BadRequestException,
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
  Req,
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
import { lodash } from "@repo/ts-utils/lodash";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { Project } from "src/project/entities/project.entity";

import { ChannelService } from "./channel.service";
import { CreateChannelDto } from "./dto/create-channel.dto";
import { ListChannelQuery } from "./dto/list-channel.dto";
import { UpdateChannelDto } from "./dto/update-channel.dto";
import { Channel } from "./entities/channel.entity";

@ApiTags("channel")
@ApiBearerAuth()
@Controller("channels")
export class ChannelController {
  constructor(private readonly channelService: ChannelService) {}

  /**
   * Create channel
   */
  @ApiOperation({ operationId: "createChannel" })
  @ApiCreatedResponse({
    description: "Create channel.",
    type: Channel,
  })
  @Post()
  async create(@Req() req: Request, @Body() createDto: CreateChannelDto) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${createDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${createDto.projectId} is deleted`,
          },
        ],
      });
    }
    const channel = await this.channelService.create(createDto);
    return channel;
  }

  /**
   * List channels
   */
  @ApiOperation({ operationId: "listChannels" })
  @ApiOkResponse({
    description: "List channels.",
    type: [Channel],
  })
  @Get()
  async list(@Query() query: ListChannelQuery, @Res() res: Response) {
    const data = await this.channelService.list(query);

    if (query._count) {
      const count = await this.channelService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find channel by id
   */
  @ApiOperation({ operationId: "getChannel" })
  @ApiOkResponse({
    description: "Get channel by id.",
    type: Channel,
  })
  @Get(":channelId")
  async get(@Param("channelId") channelId: string) {
    const channel = await this.channelService.get(channelId);
    if (!channel)
      throw new NotFoundException({
        code: errCodes.CHANNEL_NOT_FOUND,
        message: `channel ${channelId} not found.`,
        details: [
          {
            field: "channelId",
            message: `channel ${channelId} not found.`,
          },
        ],
      });
    return channel;
  }

  /**
   * Update channel
   */
  @ApiOperation({ operationId: "updateChannel" })
  @ApiOkResponse({
    description: "Update channel.",
    type: Channel,
  })
  @Patch(":channelId")
  async update(
    @Req() req: Request,
    @Param("channelId") channelId: string,
    @Body() updateDto: UpdateChannelDto,
  ) {
    const project = lodash.get(req, "state.project") as unknown as Project;
    if (project && project.deleteAt) {
      throw new BadRequestException({
        code: errCodes.PROJECT_DELETED,
        message: `Project ${updateDto.projectId} is deleted`,
        details: [
          {
            field: "projectId",
            message: `Project ${updateDto.projectId} is deleted`,
          },
        ],
      });
    }
    const channel = await this.channelService.update(channelId, updateDto);
    if (!channel)
      throw new NotFoundException({
        code: errCodes.CHANNEL_NOT_FOUND,
        message: `channel ${channelId} not found.`,
        details: [
          {
            field: "channelId",
            message: `channel ${channelId} not found.`,
          },
        ],
      });
    return channel;
  }

  /**
   * Delete channel
   */
  @ApiOperation({ operationId: "deleteChannel" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":channelId")
  async delete(
    @Param("channelId") channelId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.channelService.delete(channelId, deleteDto);
  }

  /**
   * restore channel
   */
  @ApiOperation({ operationId: "restoreChannel" })
  @ApiOkResponse({
    description: "Restore channel.",
    type: Channel,
  })
  @Post(":channelId/@restore")
  async restore(@Param("channelId") channelId: string) {
    return this.channelService.restore(channelId);
  }
}
