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

import { Public } from "@repo/shared-module/common/metadata";
import { CreateTriggerDto } from "./dto/create-trigger.dto";
import { ListTriggerQuery } from "./dto/list-trigger.dto";
import { UpdateTriggerDto } from "./dto/update-trigger.dto";
import { Trigger } from "./entities/trigger.entity";
import { TriggerService } from "./trigger.service";

@ApiTags("triggers")
@ApiBearerAuth()
@Controller("triggers")
export class TriggerController {
  constructor(private readonly triggerService: TriggerService) {}

  /**
   * Create trigger
   */
  @ApiOperation({ operationId: "createTrigger" })
  @ApiCreatedResponse({
    description: "The trigger has been successfully created.",
    type: Trigger,
  })
  @Post()
  create(@Body() createDto: CreateTriggerDto) {
    return this.triggerService.create(createDto);
  }

  /**
   * List triggers
   */
  @ApiOperation({ operationId: "listTriggers" })
  @ApiOkResponse({
    description: "A paged array of trigger.",
    type: [Trigger],
  })
  @Get()
  async list(@Query() query: ListTriggerQuery, @Res() res: Response) {
    const data = await this.triggerService.list(query);

    if (query._count) {
      const count = await this.triggerService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find trigger by id
   */
  @Public()
  @ApiOperation({ operationId: "getTrigger" })
  @ApiOkResponse({
    description: "The trigger with expected id.",
    type: Trigger,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const trigger = await this.triggerService.get(searchCriteria);
    if (!trigger)
      throw new NotFoundException({
        code: errCodes.TRIGGER_NOT_FOUND,
        message: `Trigger ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Trigger ${searchCriteria} not found.`,
          },
        ],
      });
    return trigger;
  }

  /**
   * Update trigger
   */
  @ApiOperation({ operationId: "updateTrigger" })
  @ApiOkResponse({
    description: "The trigger updated.",
    type: Trigger,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateTriggerDto,
  ) {
    const trigger = await this.triggerService.update(searchCriteria, updateDto);
    if (!trigger)
      throw new NotFoundException({
        code: errCodes.TRIGGER_NOT_FOUND,
        message: `trigger ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Trigger ${searchCriteria} not found.`,
          },
        ],
      });
    return trigger;
  }

  /**
   * Delete trigger
   */
  @ApiOperation({ operationId: "deleteTrigger" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    await this.triggerService.delete(searchCriteria);
  }
}
