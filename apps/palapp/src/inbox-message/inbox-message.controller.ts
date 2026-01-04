import {
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Request,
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
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { Response } from "express";

import { errCodes } from "src/common";

import {
  InboxMessageContentQuery,
  InboxMessageQuery,
} from "./dto/list-inbox-message.dto";
import { InboxMessageContent } from "./entities/inbox-message-content.entity";
import { InboxMessage } from "./entities/inbox-message.entity";
import { InboxMessageService } from "./inbox-message.service";

@ApiTags("inbox-message")
@ApiBearerAuth()
@Controller("inbox-messages")
export class InboxMessageController {
  constructor(private inboxMessageService: InboxMessageService) {}

  /**
   * List inbox messages for user
   */
  @ApiOperation({ operationId: "listInboxMessages" })
  @ApiCreatedResponse({
    description: "List of inbox messages for the user.",
    type: [InboxMessage],
  })
  @Get()
  async list(
    @Request() req: RequestWithPassport,
    @Query() query: InboxMessageQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.inboxMessageService.list(
      req.user.subject,
      query,
    );
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find inbox message by id
   */
  @ApiOperation({ operationId: "getInboxMessage" })
  @ApiOkResponse({
    description: "The inbox message with expected id.",
    type: InboxMessageContent,
  })
  @Get(":inboxMessageId")
  async get(
    @Param("inboxMessageId") inboxMessageId: string,
    @Query() query: InboxMessageContentQuery,
    @Request() req: RequestWithPassport,
  ) {
    const inBoxMessage = await this.inboxMessageService.get(
      inboxMessageId,
      query,
    );
    if (inBoxMessage.userId !== req.user.subject) {
      throw new ForbiddenException({
        code: errCodes.INBOX_MESSAGE_VIEW_FORBIDDEN,
        message: "No permission to view this inbox message.",
        details: [
          {
            message: "No permission to view this inbox message.",
            field: "inboxMessageId",
          },
        ],
      });
    }
    return inBoxMessage;
  }

  /**
   * Mark inbox message as read
   */
  @ApiOperation({ operationId: "readInboxMessage" })
  @ApiNoContentResponse({
    description: "The inbox message marked as read.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post(":inboxMessageId/@read")
  async markAsRead(
    @Param("inboxMessageId") inboxMessageId: string,
    @Request() req: RequestWithPassport,
  ) {
    const inBoxMessage = await this.inboxMessageService.get(inboxMessageId, {
      language: "en",
    });
    if (inBoxMessage.userId !== req.user.subject) {
      throw new ForbiddenException({
        code: errCodes.INBOX_MESSAGE_READ_FORBIDDEN,
        message: "No permission to read this inbox message.",
        details: [
          {
            message: "No permission to read this inbox message.",
            field: "inboxMessageId",
          },
        ],
      });
    }
    await this.inboxMessageService.markAsRead(inboxMessageId);
  }
}
