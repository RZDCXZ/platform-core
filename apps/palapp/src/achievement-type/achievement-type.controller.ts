import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { AchievementTypeService } from "./achievement-type.service";
import { PalAppListAchievementTypeQuery } from "./dto/list-achievement-type.dto";
import { PalAppAchievementType } from "./entities/achievement-type.entity";

@ApiTags("achievement-types")
@ApiBearerAuth()
@Controller("achievement-types")
export class AchievementTypeController {
  constructor(
    private readonly achievementTypeService: AchievementTypeService,
  ) {}

  /**
   * List achievementTypes
   */
  @ApiOperation({ operationId: "listAchievementType" })
  @ApiOkResponse({
    description: "A paged array of achievementType.",
    type: [PalAppAchievementType],
  })
  @Get()
  async list(
    @Query() query: PalAppListAchievementTypeQuery,
    @Res() res: Response,
  ) {
    const { count, list } = await this.achievementTypeService.list(query);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find achievementType by id
   */
  @ApiOperation({ operationId: "getAchievementType" })
  @ApiOkResponse({
    description: "The achievementType with expected id.",
    type: PalAppAchievementType,
  })
  @Get(":achievementTypeId")
  async get(@Param("achievementTypeId") achievementTypeId: string) {
    return await this.achievementTypeService.get(achievementTypeId);
  }
}
