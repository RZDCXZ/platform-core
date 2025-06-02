import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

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
  @Get()
  async list(@Query() query: PalAppListChatTopicQuery, @Res() res: Response) {
    const { list, count } = await this.chatTopicService.list(query);
    res.set({ "X-Total-Count": count.toString() }).json(list);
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
