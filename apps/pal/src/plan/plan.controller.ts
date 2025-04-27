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

import { CreatePlanDto } from "./dto/create-plan.dto";
import { ListPlanQuery } from "./dto/list-plan.dto";
import { UpdatePlanDto } from "./dto/update-plan.dto";
import { Plan } from "./entities/plan.entity";
import { PlanService } from "./plan.service";

@ApiTags("plans")
@ApiBearerAuth()
@Controller("plans")
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  /**
   * Create Plan
   */
  @ApiOperation({ operationId: "createPlan" })
  @ApiCreatedResponse({
    description: "The plan has been successfully created.",
    type: Plan,
  })
  @Post()
  create(@Body() createDto: CreatePlanDto) {
    return this.planService.create(createDto);
  }

  /**
   * List Plans
   */
  @ApiOperation({ operationId: "listPlans" })
  @ApiOkResponse({
    description: "A paged array of plans.",
    type: [Plan],
  })
  @Get()
  async list(@Query() query: ListPlanQuery, @Res() res: Response) {
    const data = await this.planService.list(query);

    if (query._count) {
      const count = await this.planService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find Plan by id
   */
  @ApiOperation({ operationId: "getPlan" })
  @ApiOkResponse({
    description: "The plan with expected id.",
    type: Plan,
  })
  @Get(":planId")
  async get(@Param("planId") planId: string) {
    const plan = await this.planService.get(planId);
    if (!plan)
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `Plan ${planId} not found.`,
        details: [
          {
            field: "planId",
            message: `Plan ${planId} not found.`,
          },
        ],
      });
    return plan;
  }

  /**
   * Update Plan
   */
  @ApiOperation({ operationId: "updatePlan" })
  @ApiOkResponse({
    description: "The plan updated.",
    type: Plan,
  })
  @Patch(":planId")
  async update(
    @Param("planId") planId: string,
    @Body() updateDto: UpdatePlanDto,
  ) {
    const plan = await this.planService.update(planId, updateDto);
    if (!plan)
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `Plan ${planId} not found.`,
        details: [
          {
            field: "planId",
            message: `Plan ${planId} not found.`,
          },
        ],
      });
    return plan;
  }

  /**
   * Delete Plan
   */
  @ApiOperation({ operationId: "deletePlan" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":planId")
  async delete(@Param("planId") planId: string) {
    await this.planService.delete(planId);
  }
}
