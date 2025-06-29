import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";
import { Provider } from "./entities/provider.entity";
import { ProviderService } from "./provider.service";

@Injectable()
export class LoadProviderMiddleware implements NestMiddleware {
  constructor(private readonly providerService: ProviderService) {}

  getSearchCriteria(req: Request): string | undefined {
    const match = req.originalUrl.match(/providers\/([^\/]+)/);
    return match && match[1] ? decodeURIComponent(match[1]) : undefined;
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    const searchCriteria = req.body.providerId || this.getSearchCriteria(req);
    let provider: Provider | undefined;
    if (searchCriteria) {
      try {
        provider = (await this.providerService.get(searchCriteria)) as Provider;
        lodash.set(req, "state.provider", provider);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading provider:", error);
      }

      if (!provider) {
        throw new NotFoundException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${searchCriteria} not found.`,
          details: [
            {
              field: "providerId",
              message: `Provider ${searchCriteria} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
