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
    const gearSearchCriteria = req.params.gearSearchCriteria;

    if (gearSearchCriteria) {
      const projectId = lodash.get(req, "state.project.id");
      gear = await this.gearService.getBySearchCriteria(
        projectId,
        gearSearchCriteria,
      );
    }

    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear with ${
          isValidObjectId(gearSearchCriteria)
            ? `id ${gearSearchCriteria}`
            : gearSearchCriteria
        } not found.`,
      });
    }
    lodash.set(req, "state.gear", gear);
    next();
  }
}
