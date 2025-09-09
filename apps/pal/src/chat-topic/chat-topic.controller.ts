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

import { ChatTopicService } from "./chat-topic.service";
import { CreateChatTopicDto } from "./dto/create-chat-topic.dto";
import { ListChatTopicQuery } from "./dto/list-chat-topic.dto";
import { UpdateChatTopicDto } from "./dto/update-chat-topic.dto";
import { ChatTopic } from "./entities/chat-topic.entity";

@ApiTags("chat-topics")
@ApiBearerAuth()
@Controller("chat-topics")
export class ChatTopicController {
  constructor(private readonly chatTopicService: ChatTopicService) {}

  /**
   * Create chatTopic
   */
  @ApiOperation({ operationId: "createChatTopic" })
  @ApiCreatedResponse({
    description: "The chatTopic has been successfully created.",
    type: ChatTopic,
  })
  @Post()
  create(@Body() createDto: CreateChatTopicDto) {
    return this.chatTopicService.create(createDto);
  }

  /**
   * List chatTopis
   */
  @ApiOperation({ operationId: "listChatTopics" })
  @ApiOkResponse({
    description: "A paged array of chatTopics.",
    type: [ChatTopic],
  })
  @Get()
  async list(@Query() query: ListChatTopicQuery, @Res() res: Response) {
    const data = await this.chatTopicService.list(query);

    if (query._count) {
      const count = await this.chatTopicService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find chatTopic by id
   */
  @ApiOperation({ operationId: "getChatTopic" })
  @ApiOkResponse({
    description: "The chatTopic with expected id.",
    type: ChatTopic,
  })
  @Get(":chatTopicId")
  async get(@Param("chatTopicId") chatTopicId: string) {
    const chatTopic = await this.chatTopicService.get(chatTopicId);
    if (!chatTopic)
      throw new NotFoundException({
        code: errCodes.CHAT_TOPIC_NOT_FOUND,
        message: `ChatTopic ${chatTopicId} not found.`,
        details: [
          {
            field: "chatTopicId",
            message: `ChatTopic ${chatTopicId} not found.`,
          },
        ],
      });
    return chatTopic;
  }

  /**
   * Update chatTopic
   */
  @ApiOperation({ operationId: "updateChatTopic" })
  @ApiOkResponse({
    description: "The chatTopic updated.",
    type: ChatTopic,
  })
  @Patch(":chatTopicId")
  async update(
    @Param("chatTopicId") chatTopicId: string,
    @Body() updateDto: UpdateChatTopicDto,
  ) {
    const chatTopic = await this.chatTopicService.update(
      chatTopicId,
      updateDto,
    );
    if (!chatTopic)
      throw new NotFoundException({
        code: errCodes.CHAT_TOPIC_NOT_FOUND,
        message: `ChatTopic ${chatTopicId} not found.`,
        details: [
          {
            field: "chatTopicId",
            message: `ChatTopic ${chatTopicId} not found.`,
          },
        ],
      });
    return chatTopic;
  }

  /**
   * Delete chatTopic
   */
  @ApiOperation({ operationId: "deleteChatTopic" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":chatTopicId")
  async delete(@Param("chatTopicId") chatTopicId: string) {
    await this.chatTopicService.delete(chatTopicId);
  }

  /**
   * switchTunedLLM
   */
  @ApiOperation({ operationId: "chatTopicSwitchTunedLLM" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":chatTopicId/@switchTunedLLM")
  async switchTunedLLM(@Param("chatTopicId") chatTopicId: string) {
    await this.chatTopicService.switchTunedLLM(chatTopicId);
  }
}
