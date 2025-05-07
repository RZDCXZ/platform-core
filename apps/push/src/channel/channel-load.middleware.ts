import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";

import { ChannelService } from "./channel.service";
import { Channel } from "./entities/channel.entity";

@Injectable()
export class LoadChannelMiddleware implements NestMiddleware {
  constructor(private readonly channelService: ChannelService) {}

  getChannelId(req: Request): string | undefined {
    const match = req.originalUrl.match(/channels\/([^\/]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const channelId = req.body.channelId || this.getChannelId(req);
    let channel: Channel | undefined;
    if (channelId) {
      try {
        channel = (await this.channelService.get(channelId)) as Channel;
        lodash.set(req, "state.channel", channel);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading channel:", error);
      }

      if (!channel) {
        throw new NotFoundException({
          code: errCodes.CHANNEL_NOT_FOUND,
          message: `Channel ${channelId} not found.`,
          details: [
            {
              field: "channelId",
              message: `Channel ${channelId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
