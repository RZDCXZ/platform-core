import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";
import { Recipient } from "./entities/recipient.entity";
import { RecipientService } from "./recipient.service";

@Injectable()
export class LoadRecipientMiddleware implements NestMiddleware {
  constructor(private readonly recipientService: RecipientService) {}

  getRecipientId(req: Request): string | undefined {
    const match = req.originalUrl.match(/^\/recipients\/([a-f\d]{24})(\/|$)/i);
    return match && match[1] ? decodeURIComponent(match[1]) : undefined;
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    const recipientId = req.body.recipientId || this.getRecipientId(req);
    let recipient: Recipient | undefined;
    if (recipientId) {
      try {
        recipient = (await this.recipientService.get(recipientId)) as Recipient;
        lodash.set(req, "state.recipient", recipient);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading recipient:", error);
      }

      if (!recipient) {
        throw new NotFoundException({
          code: errCodes.RECIPIENT_NOT_FOUND,
          recipient: `Recipient ${recipientId} not found.`,
          details: [
            {
              field: "recipientId",
              recipient: `Recipient ${recipientId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
