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
  PreconditionFailedException,
  Query,
  Res,
  UseInterceptors,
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
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogVdAchievementUpdatedDto } from "src/device-log/dto/create-device-log-vd-achievement-updated.dto";
import { LogRecord, setDeviceLogContext } from "src/lib/log";

import { AchievementProgressService } from "./achievement-progress.service";
import { CreateAchievementProgressDto } from "./dto/create-achievement-progress.dto";
import { ListAchievementProgressQuery } from "./dto/list-achievement-progress.dto";
import { UpdateAchievementProgressDto } from "./dto/update-achievement-progress.dto";
import {
  AchievementProgress,
  ProgressStatus,
} from "./entities/achievement-progress.entity";

@ApiTags("achievement-progresses")
@ApiBearerAuth()
@Controller("achievement-progresses")
@UseInterceptors(DeviceLogInterceptor)
export class AchievementProgressController {
  constructor(
    private readonly achievementProgressService: AchievementProgressService,
  ) {}

  /**
   * Create AchievementProgress
   */
  @ApiOperation({ operationId: "createAchievementProgress" })
  @ApiCreatedResponse({
    description: "The AchievementProgress has been successfully created.",
    type: AchievementProgress,
  })
  @Post()
  @LogRecord({ type: DeviceLogType.VD_ACHIEVEMENT_UPDATED })
  async create(
    @Body() createDto: CreateAchievementProgressDto,
    @Res() res: Response,
  ) {
    const achievementProgress =
      await this.achievementProgressService.create(createDto);
    const deviceLogContext: Omit<
      CreateDeviceLogVdAchievementUpdatedDto,
      "userId" | "source"
    > = {
      userIds: [achievementProgress.virtualDevice?.uid, createDto.uid],
      virtualDeviceIds: [achievementProgress.virtualDevice?.id],
      gearIds: [achievementProgress.virtualDevice?.gearId],
      characterIds: [achievementProgress.virtualDevice?.characterId],
      chatTopicIds: [achievementProgress.virtualDevice?.chatTopicId],
      achievementIds: [achievementProgress.achievement?.id],
      achievementTypeIds: [achievementProgress.achievementType?.id],
      achievementProgressIds: [achievementProgress.id],
      payload: {
        virtualDeviceId: achievementProgress.virtualDevice?.id,
        progressValue: createDto.progress,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(achievementProgress);
    return achievementProgress;
  }

  /**
   * List AchievementProgress
   */
  @ApiOperation({ operationId: "listAchievementProgress" })
  @ApiOkResponse({
    description: "A paged array of AchievementProgress.",
    type: [AchievementProgress],
  })
  @Get()
  async list(
    @Query() query: ListAchievementProgressQuery,
    @Res() res: Response,
  ) {
    const data = await this.achievementProgressService.list(query);

    if (query._count) {
      const count = await this.achievementProgressService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find AchievementProgress by id
   */
  @ApiOperation({ operationId: "getAchievementProgress" })
  @ApiOkResponse({
    description: "The AchievementProgress with expected id.",
    type: AchievementProgress,
  })
  @Get(":achievementProgressId")
  async get(@Param("achievementProgressId") achievementProgressId: string) {
    const AchievementProgress = await this.achievementProgressService.get(
      achievementProgressId,
    );
    if (!AchievementProgress)
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_PROGRESS_NOT_FOUND,
        message: `AchievementProgress ${achievementProgressId} not found.`,
        details: [
          {
            field: "achievementProgressId",
            message: `AchievementProgress ${achievementProgressId} not found.`,
          },
        ],
      });
    return AchievementProgress;
  }

  /**
   * Update AchievementProgress
   */
  @ApiOperation({ operationId: "updateAchievementProgress" })
  @ApiOkResponse({
    description: "The AchievementProgress updated.",
    type: AchievementProgress,
  })
  @Patch(":achievementProgressId")
  async update(
    @Param("achievementProgressId") achievementProgressId: string,
    @Body() updateDto: UpdateAchievementProgressDto,
  ) {
    const achievementProgress = await this.achievementProgressService.get(
      achievementProgressId,
    );

    if (!achievementProgress) {
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_PROGRESS_NOT_FOUND,
        message: `AchievementProgress ${achievementProgressId} not found.`,
        details: [
          {
            field: "achievementProgressId",
            message: `AchievementProgress ${achievementProgressId} not found.`,
          },
        ],
      });
    }

    // 已锁定，则无法更新
    if (achievementProgress.status === ProgressStatus.SEALED) {
      throw new PreconditionFailedException({
        code: errCodes.ACHIEVEMENT_PROGRESS_SEALED,
        message: `AchievementProgress ${achievementProgressId} is sealed, cannot update.`,
        details: [
          {
            field: "achievementProgressId",
            message: `AchievementProgress ${achievementProgressId} is sealed, cannot update.`,
          },
        ],
      });
    }

    return await this.achievementProgressService.update(
      achievementProgressId,
      updateDto,
    );
  }

  /**
   * Delete AchievementProgress
   */
  @ApiOperation({ operationId: "deleteAchievementProgress" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":achievementProgressId")
  async delete(@Param("achievementProgressId") achievementProgressId: string) {
    await this.achievementProgressService.delete(achievementProgressId);
  }

  /**
   * seal achievement progress
   */
  @ApiOperation({ operationId: "sealAchievementProgress" })
  @ApiOkResponse({
    description: "The AchievementProgress sealed.",
    type: AchievementProgress,
  })
  @Post(":achievementProgressId/@seal")
  @HttpCode(HttpStatus.OK)
  async seal(@Param("achievementProgressId") achievementProgressId: string) {
    const achievementProgress = await this.achievementProgressService.seal(
      achievementProgressId,
    );

    if (!achievementProgress) {
      throw new NotFoundException({
        code: errCodes.ACHIEVEMENT_PROGRESS_NOT_FOUND,
        message: `AchievementProgress ${achievementProgressId} not found.`,
        details: [
          {
            field: "achievementProgressId",
            message: `AchievementProgress ${achievementProgressId} not found.`,
          },
        ],
      });
    }

    return achievementProgress;
  }
}
