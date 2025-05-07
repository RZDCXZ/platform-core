import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";

import { errCodes } from "../common/err-code";

import { DeviceService } from "./device.service";
import { Device } from "./entities/device.entity";

@Injectable()
export class LoadDeviceMiddleware implements NestMiddleware {
  constructor(private readonly deviceService: DeviceService) {}

  getDeviceId(req: Request): string | undefined {
    const match = req.originalUrl.match(/devices\/([^\/]+)/);
    if (match) {
      return match[1];
    }
  }

  async use(req: Request, res: Response, next: NextFunction) {
    const deviceId = req.body.deviceId || this.getDeviceId(req);
    let device: Device | undefined;
    if (deviceId) {
      try {
        device = (await this.deviceService.get(deviceId)) as Device;
        lodash.set(req, "state.device", device);
      } catch (error) {
        // 处理查询失败的情况
        console.error("Error loading device:", error);
      }

      if (!device) {
        throw new NotFoundException({
          code: errCodes.DEVICE_NOT_FOUND,
          device: `Device ${deviceId} not found.`,
          details: [
            {
              field: "deviceId",
              device: `Device ${deviceId} not found.`,
            },
          ],
        });
      }
    }
    next();
  }
}
