import { InjectQueue } from "@nestjs/bull";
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
import dayjs from "@repo/ts-utils/dayjs";
import { Queue } from "bull";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { ACTION_SEND_MESSAGE, JOB_SEND_MESSAGE } from "src/config/constants";

import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageQuery } from "./dto/list-message.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import { Message, MessageDocument } from "./entities/message.entity";
import { MessageService } from "./message.service";

@ApiTags("message")
@ApiBearerAuth()
@Controller("messages")
export class MessageController {
  constructor(
    private readonly messageService: MessageService,
    @InjectQueue(JOB_SEND_MESSAGE)
    private readonly sendMessageQueue: Queue,
  ) {}

  /**
   * Create message
   */
  @ApiOperation({ operationId: "createMessage" })
  @ApiCreatedResponse({
    description: "Create message.",
    type: Message,
  })
  @Post()
  async create(@Body() createDto: CreateMessageDto) {
    let message = await this.messageService.create(createDto);
    if (createDto.publish) {
      message = (await this.messageService.publish(message)) as MessageDocument;
      await this.sendMessageQueue.add(ACTION_SEND_MESSAGE, message.id, {
        delay: dayjs(message?.scheduledAt).diff(dayjs(), "ms"),
      });
    }
    return message;
  }

  /**
   * List messages
   */
  @ApiOperation({ operationId: "listMessages" })
  @ApiOkResponse({
    description: "List messages.",
    type: [Message],
  })
  @Get()
  async list(@Query() query: ListMessageQuery, @Res() res: Response) {
    const data = await this.messageService.list(query);

    if (query._count) {
      const count = await this.messageService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find message by id
   */
  @ApiOperation({ operationId: "getMessage" })
  @ApiOkResponse({
    description: "Get message by id.",
    type: Message,
  })
  @Get(":messageId")
  async get(@Param("messageId") messageId: string) {
    const message = await this.messageService.get(messageId);
    if (!message)
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `message ${messageId} not found.`,
        details: [
          {
            field: "messageId",
            message: `message ${messageId} not found.`,
          },
        ],
      });
    return message;
  }

  /**
   * Update message
   */
  @ApiOperation({ operationId: "updateMessage" })
  @ApiOkResponse({
    description: "Update message.",
    type: Message,
  })
  @Patch(":messageId")
  async update(
    @Param("messageId") messageId: string,
    @Body() updateDto: UpdateMessageDto,
  ) {
    let message = await this.messageService.update(messageId, updateDto);
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `message ${messageId} not found.`,
        details: [
          {
            field: "messageId",
            message: `message ${messageId} not found.`,
          },
        ],
      });
    }

    if (updateDto.publish) {
      message = await this.messageService.publish(message);
      await this.sendMessageQueue.add(ACTION_SEND_MESSAGE, messageId, {
        delay: dayjs(message?.scheduledAt).diff(dayjs(), "ms"),
      });
    }

    return message;
  }

  /**
   * Delete message
   */
  @ApiOperation({ operationId: "deleteMessage" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":messageId")
  async delete(
    @Param("messageId") messageId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.messageService.delete(messageId, deleteDto);
  }

  /**
   * restore message
   */
  @ApiOperation({ operationId: "restoreMessage" })
  @ApiOkResponse({
    description: "Restore message.",
    type: Message,
  })
  @Post(":messageId/@restore")
  async restore(@Param("messageId") messageId: string) {
    return this.messageService.restore(messageId);
  }

  /**
   * 撤回消息
   */
  @ApiOperation({ operationId: "recallMessage" })
  @ApiOkResponse({
    description: "Recall message.",
    type: Message,
  })
  @Post(":messageId/@recall")
  async recall(@Param("messageId") messageId: string) {
    return this.messageService.recall(messageId);
  }
}
