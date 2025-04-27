import { Controller, Get, Param, Query, Res } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { PalAppListPlanQuery } from "./dto/list-plan.dto";
import { PalAppPlan } from "./entities/plan.entity";
import { PlanService } from "./plan.service";

@ApiTags("plans")
@ApiBearerAuth()
@Controller("plans")
export class PlanController {
  constructor(private readonly planService: PlanService) {}

  /**
   * List Plans
   */
  @ApiOperation({ operationId: "listPlans" })
  @ApiOkResponse({
    description: "A paged array of plans.",
    type: [PalAppPlan],
  })
  @Get()
  async list(@Query() query: PalAppListPlanQuery, @Res() res: Response) {
    const { count, list } = await this.planService.list(query);
    if (query._count) {
      res.set({ "X-Total-Count": count.toString() }).json(list);
    } else {
      res.json(list);
    }
    return list;
  }

  /**
   * Find Plan by id
   */
  @ApiOperation({ operationId: "getPlan" })
  @ApiOkResponse({
    description: "The plan with expected id.",
    type: PalAppPlan,
  })
  @Get(":planId")
  async get(@Param("planId") planId: string) {
    return await this.planService.get(planId);
  }
}
