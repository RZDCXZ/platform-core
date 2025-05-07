import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";

import { Provider } from "./entities/provider.entity";
import { ProviderService } from "./provider.service";

@Injectable()
export class LoadProviderMiddleware implements NestMiddleware {
  constructor(private readonly providerService: ProviderService) {}

  getProviderId(req: Request): string | undefined {
    const match = req.originalUrl.match(/providers\/([^\/]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const providerId = req.body.providerId || this.getProviderId(req);
    let provider: Provider | undefined;
    if (providerId) {
      try {
        provider = (await this.providerService.get(providerId)) as Provider;
        lodash.set(req, "state.provider", provider);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading provider:", error);
      }

      if (!provider) {
        throw new NotFoundException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${providerId} not found.`,
          details: [
            {
              field: "providerId",
              message: `Provider ${providerId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
