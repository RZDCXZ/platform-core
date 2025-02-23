import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { lodash } from '@repo/ts-utils/lodash';
import { NextFunction, Request, Response } from 'express';

import { errCodes } from 'src/common/err-code';

import { Gear } from './entities/gear.entity';
import { GearService } from './gear.service';

@Injectable()
export class LoadGearMiddleware implements NestMiddleware {
  constructor(private readonly gearService: GearService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    let gear: Gear;
    const gearId = req.params.gearId;

    if (gearId) {
      try {
        gear = await this.gearService.get(gearId);
        lodash.set(req, 'state.gear', gear);
      } catch (error) {
        // 处理查询设备失败的情况
        console.error('Error loading gear:', error);
      }
    }

    if (!gear) {
      throw new NotFoundException({
        code: errCodes.GEAR_NOT_FOUND,
        message: `Gear ${gearId} not found.`,
      });
    }
    next();
  }
}
