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

import { ChatTopicService } from "./chat-topic.service";
import { PalAppListChatTopicQuery } from "./dto/list-chat-topic.dto";
import { PalAppChatTopic } from "./entities/chat-topic.entity";

@ApiTags("chat-topics")
@ApiBearerAuth()
@Controller("chat-topics")
export class ChatTopicController {
  constructor(private readonly chatTopicService: ChatTopicService) {}

  /**
   * List chatTopics
   */
  @ApiOperation({ operationId: "getChatTopics" })
  @ApiOkResponse({
    description: "A paged array of chatTopics.",
    type: [PalAppChatTopic],
  })
  @Cache(true, settings.response.cache.ttl)
  @Get()
  async list(
    @Query() query: PalAppListChatTopicQuery,
    @Request() req: RequestWithPassport,
    @Res({ passthrough: true }) res: Response,
  ) {
    const scope = req.user.ns.split("/")[0];
    const { list, count } = await this.chatTopicService.list(query, scope);
    res.set({ "X-Total-Count": count.toString() });
    return list;
  }

  /**
   * Find chatTopic by id
   */
  @ApiOperation({ operationId: "getChatTopic" })
  @ApiOkResponse({
    description: "The chatTopic with expected id.",
    type: PalAppChatTopic,
  })
  @Get(":chatTopicId")
  async get(@Param("chatTopicId") chatTopicId: string) {
    return await this.chatTopicService.get(chatTopicId);
  }
}
