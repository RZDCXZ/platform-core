import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";
import { set } from "lodash";

import { errCodes } from "../common/err-code";
import { Message } from "./entities/message.entity";
import { MessageService } from "./message.service";

@Injectable()
export class LoadMessageMiddleware implements NestMiddleware {
  constructor(private readonly messageService: MessageService) {}

  getMessageId(req: Request): string | undefined {
    const match = req.originalUrl.match(/message\/([^/@]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    const messageId = req.body.messageId || this.getMessageId(req);
    let message: Message | undefined;

    if (messageId) {
      try {
        message = (await this.messageService.get(messageId)) as Message;
        set(req, "state.message", message);
      } catch (error) {
        console.error("Error loading message:", error);
      }

      if (!message) {
        throw new NotFoundException({
          code: errCodes.MESSAGE_NOT_FOUND,
          message: `Message ${messageId} not found.`,
          details: [
            {
              field: "messageId",
              message: `Message ${messageId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
