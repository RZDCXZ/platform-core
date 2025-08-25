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
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiExtraModels,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";

import { ProjectGuardModule, WithProjectGuard } from "../project/project.guard";
import { CreateMessageDto } from "./dto/create-message.dto";
import { ListMessageDto } from "./dto/list-message.dto";
import { SendTestMessageDto } from "./dto/send-test-message.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateMessageDto } from "./dto/update-message.dto";
import {
  AppMsgChannelConfig,
  EmailMsgChannelConfig,
  InSiteMsgChannelConfig,
  Message,
  MktEmailMsgChannelConfig,
  MktSmsMsgChannelConfig,
  SmsMsgChannelConfig,
} from "./entities/message.entity";
import { MessageService } from "./message.service";

@ApiTags("message")
@ApiBearerAuth()
@Controller("message")
@ApiExtraModels(
  SmsMsgChannelConfig,
  MktSmsMsgChannelConfig,
  EmailMsgChannelConfig,
  MktEmailMsgChannelConfig,
  AppMsgChannelConfig,
  InSiteMsgChannelConfig,
)
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  /**
   * Create message
   */
  @ApiOperation({
    operationId: "createMessage",
  })
  @ApiCreatedResponse({
    description: "Create message.",
    type: Message,
  })
  @WithProjectGuard({
    module: ProjectGuardModule.MESSAGE,
    checkDeleted: true,
  })
  @Post()
  async create(@Body() createDto: CreateMessageDto) {
    return await this.messageService.create(createDto);
  }

  /**
   * List messages
   */
  @ApiOperation({ operationId: "listMessage" })
  @ApiOkResponse({
    description: "List messages.",
    type: [Message],
  })
  @Get()
  async list(@Query() queryDto: ListMessageDto, @Res() res: Response) {
    const messages = await this.messageService.list(queryDto);
    if (queryDto._count) {
      const count = await this.messageService.count(queryDto);
      res.set({ "X-Total-Count": count.toString() }).json(messages);
    } else {
      res.json(messages);
    }

    return messages;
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
    const tags = await this.messageService.suggestTags(queryDto);

    if (queryDto._count) {
      const totalCount = await this.messageService.countSuggestTags(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(tags);
    } else {
      res.json(tags);
    }
  }

  /**
   * Get message by ID
   */
  @ApiOperation({ operationId: "getMessage" })
  @ApiOkResponse({
    description: "Get message details.",
    type: Message,
  })
  @ApiNotFoundResponse({
    description: "Message not found.",
  })
  @Get(":messageId")
  async get(@Param("messageId") messageId: string) {
    const message = await this.messageService.get(messageId);
    if (!message) {
      throw new NotFoundException({
        code: errCodes.MESSAGE_NOT_FOUND,
        message: `Message with ID ${messageId} not found`,
      });
    }
    return message;
  }

  /**
   * Delete message by ID
   */
  @ApiOperation({ operationId: "deleteMessage" })
  @ApiNoContentResponse({
    description: "Message deleted successfully.",
  })
  @ApiNotFoundResponse({
    description: "Message not found.",
  })
  @ApiConflictResponse({
    description: "Message status invalid for deletion.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":messageId")
  async delete(
    @Param("messageId") messageId: string,
    @Body() deleteDto: BaseDeleteDto,
  ) {
    await this.messageService.delete(messageId, deleteDto);
  }

  /**
   * Send message by ID
   */
  @ApiOperation({ operationId: "sendMessage" })
  @ApiCreatedResponse({
    description: "Message sent successfully.",
    type: Message,
  })
  @ApiNotFoundResponse({
    description: "Message not found.",
  })
  @ApiConflictResponse({
    description: "Message status invalid for sending.",
  })
  @Post(":messageId/@send")
  async send(@Param("messageId") messageId: string) {
    const message = await this.messageService.send(messageId);
    return message;
  }

  /**
   * Recall message by ID
   */
  @ApiOperation({ operationId: "recallMessage" })
  @ApiCreatedResponse({
    description: "Message recalled successfully.",
    type: Message,
  })
  @ApiNotFoundResponse({
    description: "Message not found.",
  })
  @ApiConflictResponse({
    description: "Message status invalid for recall.",
  })
  @Post(":messageId/@recall")
  async recall(@Param("messageId") messageId: string) {
    const message = await this.messageService.recall(messageId);
    return message;
  }

  /**
   * Update message by ID
   */
  @ApiOperation({ operationId: "updateMessage" })
  @ApiOkResponse({
    description: "Message updated successfully.",
    type: Message,
  })
  @ApiNotFoundResponse({
    description: "Message not found or project not found.",
  })
  @ApiConflictResponse({
    description: "Message status invalid for update.",
  })
  @ApiBadRequestResponse({
    description: "Validation failed.",
  })
  @Patch(":messageId")
  async update(
    @Param("messageId") messageId: string,
    @Body() updateDto: UpdateMessageDto,
  ) {
    const message = await this.messageService.update(messageId, updateDto);
    return message;
  }

  /**
   * Collect message status statistics
   */
  @ApiOperation({ operationId: "collectMessageStatus" })
  @ApiOkResponse({
    description: "Collect message status statistics.",
    type: Message,
  })
  @ApiNotFoundResponse({
    description: "Message not found.",
  })
  @Post(":messageId/@collectStatus")
  async collectMessageStatus(@Param("messageId") messageId: string) {
    const message = await this.messageService.collectMessageStatus(messageId);
    return message;
  }

  /**
   * send a test message
   */
  @ApiOperation({ operationId: "sendTestMessage" })
  @Post("@test-send")
  async sendTestMessage(@Body() sendTestMessageDto: SendTestMessageDto) {
    return await this.messageService.sendTestMessage(sendTestMessageDto);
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
}
