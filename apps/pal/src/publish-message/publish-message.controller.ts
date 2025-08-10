import { InjectQueue } from "@nestjs/bull";
import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Request,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Queue } from "bull";
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import {
  ACTION_PUBLISH_MSG_FOLLOW_UP,
  JOB_PUBLISH_MSG_FOLLOW_UP,
} from "src/config/constants";

import { CreatePublishMessageDto } from "./dto/create-publish-message.dto";
import { ListPublishMessageQuery } from "./dto/list-publish-message.dto";
import { PublishMessage } from "./entities/publish-message.entity";
import { PublishMessageService } from "./publish-message.service";

@ApiTags("publish-messages")
@ApiBearerAuth()
@Controller("publish-messages")
export class PublishMessageController {
  constructor(
    private readonly publishMessageService: PublishMessageService,
    @InjectQueue(JOB_PUBLISH_MSG_FOLLOW_UP)
    private readonly publishMsgFollowUpActionsQueue: Queue,
  ) {}

  /**
   * Create publish message
   */
  @ApiOperation({ operationId: "createPublishMessage" })
  @ApiCreatedResponse({
    description: "The publish message has been successfully created.",
    type: PublishMessage,
  })
  @Post()
  async create(
    @Request() req: RequestWithPassport,
    @Body() createDto: CreatePublishMessageDto,
  ) {
    const uid = req.user.subject;
    const publishMessage = await this.publishMessageService.create(
      createDto,
      uid,
    );
    await this.publishMsgFollowUpActionsQueue.add(
      ACTION_PUBLISH_MSG_FOLLOW_UP,
      publishMessage,
    );
    return publishMessage;
  }

  /**
   * List publish messages
   */
  @ApiOperation({ operationId: "listPublishMessages" })
  @ApiOkResponse({
    description: "A paged array of publish messages.",
    type: [PublishMessage],
  })
  @Get()
  async list(@Query() query: ListPublishMessageQuery, @Res() res: Response) {
    const data = await this.publishMessageService.list(query);

    if (query._count) {
      const count = await this.publishMessageService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find publish message by id
   */
  @ApiOperation({ operationId: "getPublishMessage" })
  @ApiOkResponse({
    description: "The publish message with expected id.",
    type: PublishMessage,
  })
  @Get(":publishMessageId")
  async get(@Param("publishMessageId") publishMessageId: string) {
    return this.publishMessageService.get(publishMessageId);
  }
}
