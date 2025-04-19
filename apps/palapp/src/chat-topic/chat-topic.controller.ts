import { Controller, Get, Param } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";

import { ChatTopicService } from "./chat-topic.service";
import { PalAppChatTopic } from "./entities/chat-topic.entity";

@ApiTags("chat-topics")
@ApiBearerAuth()
@Controller("chat-topics")
export class ChatTopicController {
  constructor(private readonly chatTopicService: ChatTopicService) {}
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
