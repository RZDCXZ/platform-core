import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Request,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { ConsumePointDto, ListPointsQueryDto } from "./dto";
import { PointsConsumeResult, PointsResult } from "./entities/points.entity";
import { PointsService } from "./points.service";

@ApiTags("points")
@ApiBearerAuth()
@Controller("points")
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  /**
   * 获取积分记录
   *
   * @param req - 请求对象
   * @returns 总积分和积分明细列表
   */
  @ApiOperation({
    operationId: "getPoints",
    description: "Get current points and point records",
  })
  @ApiOkResponse({
    description: "Points and records retrieved successfully",
    type: PointsResult,
  })
  @Get()
  async getPoints(
    @Request() req: RequestWithPassport,
    @Query() query: ListPointsQueryDto,
  ): Promise<PointsResult> {
    const { uname: gearId } = req.user;
    return await this.pointsService.getPoints(gearId, query);
  }

  /**
   * 消耗积分
   *
   * @param req - 请求对象
   * @param dto - 消耗积分参数
   * @returns 更新后的 membership
   */
  @ApiOperation({
    operationId: "consumePoint",
    description: "Consume points",
  })
  @ApiOkResponse({
    description: "Points have been consumed",
    type: PointsConsumeResult,
  })
  @HttpCode(200)
  @Post("@consume")
  async consume(
    @Request() req: RequestWithPassport,
    @Body() dto: ConsumePointDto,
  ) {
    const { uname: gearId } = req.user;
    return await this.pointsService.consumePoints(gearId, dto);
  }
}
