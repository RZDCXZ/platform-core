import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { AchievementService } from "./achievement.service";
import { PalAppListAchievementQuery } from "./dto/list-achievement.dto";
import { PalAppAchievement } from "./entities/achievement.entity";

@ApiTags("achievements")
@ApiBearerAuth()
@Controller("achievements")
export class AchievementController {
  constructor(private readonly achievementService: AchievementService) {}

  /**
   * List achievements
   */
  @ApiOperation({ operationId: "listAchievements" })
  @ApiOkResponse({
    description: "A paged array of achievements.",
    type: [PalAppAchievement],
  })
  @Get()
  async list(@Query() query: PalAppListAchievementQuery, @Res() res: Response) {
    const { count, list } = await this.achievementService.list(query);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find achievement by id
   */
  @ApiOperation({ operationId: "getAchievement" })
  @ApiOkResponse({
    description: "The achievement with expected id.",
    type: PalAppAchievement,
  })
  @Get(":achievementId")
  async get(@Param("achievementId") achievementId: string) {
    return await this.achievementService.get(achievementId);
  }
}
