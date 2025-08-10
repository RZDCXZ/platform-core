import { Injectable, NestMiddleware } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { getPod, getVirtualDevice } from "@haivivi/pal-sdk-ts-fetch";

@Injectable()
export class LoadPodMiddleware implements NestMiddleware {
  constructor() {}

  getVirtualDeviceId(req: Request): string | undefined {
    const match = req.originalUrl.match(/virtual-devices\/([^/]+)/);
    return match && match[1] ? decodeURIComponent(match[1]) : undefined;
  }

  getPodId(req: Request): string | undefined {
    const match = req.originalUrl.match(/pods\/([^/]+)/) || req.body.podId;
    return match && match[1] ? decodeURIComponent(match[1]) : undefined;
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    const virtualDeviceId = this.getVirtualDeviceId(req);
    const podId = req.body.podId || this.getPodId(req);

    if (virtualDeviceId) {
      const { data: virtualDevice } = await getVirtualDevice({
        path: { searchCriteria: virtualDeviceId },
      });

      lodash.set(req, "state.virtualDevice", virtualDevice);
    }

    if (podId) {
      const { data: pod } = await getPod({
        path: { searchCriteria: podId },
      });

      lodash.set(req, "state.pod", pod);
    }

    next();
  }
}
