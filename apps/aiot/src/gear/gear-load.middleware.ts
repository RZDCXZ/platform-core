import { Injectable, NestMiddleware, NotFoundException } from "@nestjs/common";
import { lodash } from "@repo/ts-utils/lodash";
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { errCodes } from "src/common/err-code";

import { Gear } from "./entities/gear.entity";
import { GearService } from "./gear.service";

@Injectable()
export class LoadGearMiddleware implements NestMiddleware {
  constructor(private readonly gearService: GearService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let gear: Gear;
    const gearId = req.params.gearId;
    const searchCriteria = req.params.searchCriteria;

    if (gearId || isValidObjectId(searchCriteria)) {
      try {
        gear = await this.gearService.get(gearId ?? searchCriteria);
      } catch (error) {
        // 处理查询设备失败的情况
        console.error("Error loading gear:", error);
      }
    }

    if (searchCriteria) {
      const projectId = lodash.get(req, "state.project.id");
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;

        try {
          if (prop === "eid") {
            gear = await this.gearService.getByEid(projectId, value);
          }

          if (prop === "sn") {
            gear = await this.gearService.getBySn(projectId, value);
          }
        } catch (error) {
          console.error("Error loading gear:", error);
        }
      }
    }

    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear ${gearId ?? searchCriteria} not found.`,
      });
    }
    lodash.set(req, "state.gear", gear);
    next();
  }
}
