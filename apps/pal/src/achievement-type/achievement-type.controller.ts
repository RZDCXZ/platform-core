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
import { ListAchievementTypeQuery } from "@repo/shared-module/achievement-type/dto/list-achievement-type.dto";
import { Response } from "express";

import { errCodes } from "src/common";

import { AchievementTypeService } from "./achievement-type.service";
import { CreateAchievementTypeDto } from "./dto/create-achievement-type.dto";
import { UpdateAchievementTypeDto } from "./dto/update-achievement-type.dto";
import { AchievementType } from "./entities/achievement-type.entity";

@ApiTags("achievement-types")
@ApiBearerAuth()
@Controller("achievement-types")
export class AchievementTypeController {
  constructor(
    private readonly achievementTypeService: AchievementTypeService,
  ) {}

  /**
   * Create achievementType
   */
  @ApiOperation({ operationId: "createAchievementType" })
  @ApiCreatedResponse({
    description: "The achievementType has been successfully created.",
    type: AchievementType,
  })
  @Post()
  create(@Body() createDto: CreateAchievementTypeDto) {
    return this.achievementTypeService.create(createDto);
  }

  /**
   * List achievementTypes
   */
  @ApiOperation({ operationId: "listAchievementType" })
  @ApiOkResponse({
    description: "A paged array of achievementType.",
    type: [AchievementType],
  })
  @Get()
  async list(@Query() query: ListAchievementTypeQuery, @Res() res: Response) {
    const data = await this.achievementTypeService.list(query);

    if (query._count) {
      const count = await this.achievementTypeService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find achievementType by id
   */
  @ApiOperation({ operationId: "getAchievementType" })
  @ApiOkResponse({
    description: "The achievementType with expected id.",
    type: AchievementType,
  })
  @Get(":achievementTypeId")
  async get(@Param("achievementTypeId") achievementTypeId: string) {
    const achievementType =
      await this.achievementTypeService.get(achievementTypeId);
    if (!achievementType)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_TYPE_NOT_FOUND,
        message: `AchievementType ${achievementTypeId} not found.`,
        details: [
          {
            field: "achievementTypeId",
            message: `AchievementType ${achievementTypeId} not found.`,
          },
        ],
      });
    return achievementType;
  }

  /**
   * Update achievementType
   */
  @ApiOperation({ operationId: "updateAchievementType" })
  @ApiOkResponse({
    description: "The achievementType updated.",
    type: AchievementType,
  })
  @Patch(":achievementTypeId")
  async update(
    @Param("achievementTypeId") achievementTypeId: string,
    @Body() updateDto: UpdateAchievementTypeDto,
  ) {
    const achievementType = await this.achievementTypeService.update(
      achievementTypeId,
      updateDto,
    );
    if (!achievementType)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_TYPE_NOT_FOUND,
        message: `AchievementType ${achievementTypeId} not found.`,
        details: [
          {
            field: "achievementTypeId",
            message: `AchievementType ${achievementTypeId} not found.`,
          },
        ],
      });
    return achievementType;
  }

  /**
   * Delete achievementType
   */
  @ApiOperation({ operationId: "deleteAchievementType" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":achievementTypeId")
  async delete(@Param("achievementTypeId") achievementTypeId: string) {
    await this.achievementTypeService.delete(achievementTypeId);
  }

  /**
   * Safe delete achievementType (check if has achievements)
   */
  @ApiOperation({ operationId: "safeDeleteAchievementType" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":achievementTypeId/@safe-delete")
  async safeDelete(@Param("achievementTypeId") achievementTypeId: string) {
    await this.achievementTypeService.safeDelete(achievementTypeId);
  }
}
