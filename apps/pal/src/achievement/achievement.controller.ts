import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";

import { ListAchievementQuery } from "@repo/shared-module/achievement/dto/list-achievement.dto";
import { AchievementService } from "./achievement.service";
import { AggregateAchievementDto } from "./dto/aggregate-achievement.dto";
import { CreateAchievementDto } from "./dto/create-achievement.dto";
import { UpdateAchievementDto } from "./dto/update-achievement.dto";
import { AchievementAggregateResult } from "./entities/achievement.aggregate.entity";
import { Achievement } from "./entities/achievement.entity";

@ApiTags("achievements")
@ApiBearerAuth()
@Controller("achievements")
export class AchievementController {
  constructor(private readonly achievementService: AchievementService) {}

  /**
   * Create achievement
   */
  @ApiOperation({ operationId: "createAchievement" })
  @ApiCreatedResponse({
    description: "The achievement has been successfully created.",
    type: Achievement,
  })
  @Post()
  create(@Body() createDto: CreateAchievementDto) {
    return this.achievementService.create(createDto);
  }

  /**
   * List achievements
   */
  @ApiOperation({ operationId: "listAchievements" })
  @ApiOkResponse({
    description: "A paged array of achievements.",
    type: [Achievement],
  })
  @Get()
  async list(@Query() query: ListAchievementQuery, @Res() res: Response) {
    const data = await this.achievementService.list(query);

    if (query._count) {
      const count = await this.achievementService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find achievement by id
   */
  @ApiOperation({ operationId: "getAchievement" })
  @ApiOkResponse({
    description: "The achievement with expected id.",
    type: Achievement,
  })
  @Get(":achievementId")
  async get(@Param("achievementId") achievementId: string) {
    const achievement = await this.achievementService.get(achievementId);
    if (!achievement)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_NOT_FOUND,
        message: `Achievement ${achievementId} not found.`,
        details: [
          {
            field: "achievementId",
            message: `Achievement ${achievementId} not found.`,
          },
        ],
      });
    return achievement;
  }

  /**
   * Update achievement
   */
  @ApiOperation({ operationId: "updateAchievement" })
  @ApiOkResponse({
    description: "The achievement updated.",
    type: Achievement,
  })
  @Patch(":achievementId")
  async update(
    @Param("achievementId") achievementId: string,
    @Body() updateDto: UpdateAchievementDto,
  ) {
    const achievement = await this.achievementService.update(
      achievementId,
      updateDto,
    );
    if (!achievement)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_NOT_FOUND,
        message: `Achievement ${achievementId} not found.`,
        details: [
          {
            field: "achievementId",
            message: `Achievement ${achievementId} not found.`,
          },
        ],
      });
    return achievement;
  }

  /**
   * Delete achievement
   */
  @ApiOperation({ operationId: "deleteAchievement" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":achievementId")
  async delete(@Param("achievementId") achievementId: string) {
    await this.achievementService.delete(achievementId);
  }

  /**
   * Aggregate devices
   */
  @ApiOperation({ operationId: "aggregateAchievements" })
  @ApiOkResponse({
    description: "A paged array of achievements aggregate results.",
    type: [AchievementAggregateResult],
  })
  @Post("@aggregate")
  async aggregate(
    @Query() query: ListAchievementQuery,
    @Body() body: AggregateAchievementDto,
  ) {
    return this.achievementService.aggregate(query, body);
  }
}
