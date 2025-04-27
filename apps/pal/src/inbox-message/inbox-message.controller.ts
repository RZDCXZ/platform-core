import { Controller, Get, Param, Post, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { ListInboxMessageQuery } from "./dto/list-inbox-message.dto";
import { InboxMessage } from "./entities/inbox-message.entity";
import { InboxMessageService } from "./inbox-message.service";

@ApiTags("inbox-messages")
@ApiBearerAuth()
@Controller("inbox-messages")
export class InboxMessageController {
  constructor(private readonly inboxMessageService: InboxMessageService) {}

  /**
   * List inbox messages
   */
  @ApiOperation({ operationId: "listInboxMessages" })
  @ApiOkResponse({
    description: "A paged array of inbox messages.",
    type: [InboxMessage],
  })
  @Get()
  async list(@Query() query: ListInboxMessageQuery, @Res() res: Response) {
    const data = await this.inboxMessageService.list(query);

    if (query._count) {
      const count = await this.inboxMessageService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find inbox message by id
   */
  @ApiOperation({ operationId: "getInboxMessage" })
  @ApiOkResponse({
    description: "The inbox message with expected id.",
    type: InboxMessage,
  })
  @Get(":inboxMessageId")
  async get(@Param("inboxMessageId") inboxMessageId: string) {
    return this.inboxMessageService.get(inboxMessageId);
  }

  /**
   * Read inbox message by id
   */
  @ApiOperation({ operationId: "readInboxMessage" })
  @ApiOkResponse({
    description: "Read the inbox message with expected id.",
    type: InboxMessage,
  })
  @Post(":inboxMessageId/@read")
  async read(@Param("inboxMessageId") inboxMessageId: string) {
    return this.inboxMessageService.read(inboxMessageId);
  }
}
