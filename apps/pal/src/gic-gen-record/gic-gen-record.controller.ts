import { InjectQueue } from "@nestjs/bull";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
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
import { Queue } from "bull";
import { Response } from "express";

import { errCodes } from "src/common";
import {
  ACTION_GIC_GEN_RECORD,
  JOB_GIC_GEN_RECORD,
} from "src/config/constants";
import { GeneralCampaignService } from "src/general-campaign";
import { PlanService } from "src/plan";

import { CreateGicGenRecordDto } from "./dto/create-gic-gen-record.dto";
import { ListGicGenRecordQuery } from "./dto/list-gic-gen-record.dto";
import { UpdateGicGenRecordDto } from "./dto/update-gic-gen-record.dto";
import { UpdateGicStatusDto } from "./dto/update-gic-status.dto";
import { GicGenRecord } from "./entities/gic-gen-record.entity";
import { GicGenRecordService } from "./gic-gen-record.service";

@ApiTags("gic-gen-records")
@ApiBearerAuth()
@Controller("gic-gen-records")
export class GicGenRecordController {
  constructor(
    private readonly gicGenRecordService: GicGenRecordService,
    @InjectQueue(JOB_GIC_GEN_RECORD)
    private readonly gicGenRecordQueue: Queue,
    private readonly generalCampaignService: GeneralCampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Create gic generation record
   */
  @ApiOperation({ operationId: "createGicGenRecord" })
  @ApiCreatedResponse({
    description: "The gic generation record has been successfully created.",
    type: GicGenRecord,
  })
  @Post()
  async create(@Body() createDto: CreateGicGenRecordDto) {
    const generalCampaign = await this.generalCampaignService.get(
      createDto.generalCampaign,
    );
    if (!generalCampaign) {
      throw new NotFoundException({
        code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
        message: `General campaign ${createDto.generalCampaign} not found.`,
        details: [
          {
            message: `General campaign ${createDto.generalCampaign} not found.`,
            field: "generalCampaignId",
          },
        ],
      });
    }
    const plan = await this.planService.get(generalCampaign.freePlan.id);
    if (!plan) {
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `Plan ${generalCampaign.freePlan.id} not found.`,
        details: [
          {
            message: `Plan ${generalCampaign.freePlan.id} not found.`,
            field: "generalCampaignId",
          },
        ],
      });
    }
    const record = await this.gicGenRecordService.create(createDto);

    await this.gicGenRecordQueue.add(ACTION_GIC_GEN_RECORD, record.id);

    return record;
  }

  /**
   * List gic generation records
   */
  @ApiOperation({ operationId: "listGicGenRecords" })
  @ApiOkResponse({
    description: "A paged array of gic generation records.",
    type: [GicGenRecord],
  })
  @Get()
  async list(@Query() query: ListGicGenRecordQuery, @Res() res: Response) {
    const data = await this.gicGenRecordService.list(query);

    if (query._count) {
      const count = await this.gicGenRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find gic generation record by id
   */
  @ApiOperation({ operationId: "getGicGenRecord" })
  @ApiOkResponse({
    description: "The gic generation record with the expected id.",
    type: GicGenRecord,
  })
  @Get(":gicGenRecordId")
  async get(@Param("gicGenRecordId") gicGenRecordId: string) {
    const record = await this.gicGenRecordService.get(gicGenRecordId);
    if (!record)
      throw new NotFoundException({
        code: errCodes.GIC_GEN_RECORD_NOT_FOUND,
        message: `Gic generation record ${gicGenRecordId} not found.`,
        details: [
          {
            message: `Gic generation record ${gicGenRecordId} not found.`,
            field: "gicGenRecordId",
          },
        ],
      });
    return record;
  }

  /**
   * Update gic generation record
   */
  @ApiOperation({ operationId: "updateGicGenRecord" })
  @ApiOkResponse({
    description: "The gic generation record updated.",
    type: GicGenRecord,
  })
  @Patch(":gicGenRecordId")
  async update(
    @Param("gicGenRecordId") gicGenRecordId: string,
    @Body() updateDto: UpdateGicGenRecordDto,
  ) {
    if (updateDto.generalCampaign) {
      const generalCampaign = await this.generalCampaignService.get(
        updateDto.generalCampaign,
      );
      if (!generalCampaign) {
        throw new NotFoundException({
          code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
          message: `General campaign ${updateDto.generalCampaign} not found.`,
          details: [
            {
              message: `General campaign ${updateDto.generalCampaign} not found.`,
              field: "generalCampaignId",
            },
          ],
        });
      }
      const plan = await this.planService.get(generalCampaign.freePlan.id);
      if (!plan) {
        throw new NotFoundException({
          code: errCodes.PLAN_NOT_FOUND,
          message: `Plan ${generalCampaign.freePlan.id} not found.`,
          details: [
            {
              message: `Plan ${generalCampaign.freePlan.id} not found.`,
              field: "generalCampaignId",
            },
          ],
        });
      }
    }
    const record = await this.gicGenRecordService.update(
      gicGenRecordId,
      updateDto,
    );
    if (!record)
      throw new NotFoundException({
        code: errCodes.GIC_GEN_RECORD_NOT_FOUND,
        message: `Gic generation record ${gicGenRecordId} not found.`,
        details: [
          {
            message: `Gic generation record ${gicGenRecordId} not found.`,
            field: "gicGenRecordId",
          },
        ],
      });
    return record;
  }

  /**
   * Delete gic generation record
   */
  @ApiOperation({ operationId: "deleteGicGenRecord" })
  @ApiNoContentResponse({
    description: "The gic generation record has been successfully deleted.",
  })
  @Delete(":gicGenRecordId")
  @HttpCode(204)
  async delete(@Param("gicGenRecordId") gicGenRecordId: string) {
    await this.gicGenRecordService.delete(gicGenRecordId);
  }

  /**
   * Update gift card status
   */
  @ApiOperation({ operationId: "updateGicStatus" })
  @ApiNoContentResponse({
    description:
      "Batch update gift card status with expected gic generation record ID.",
  })
  @Post(":gicGenRecordId/@updateGicStatus")
  @HttpCode(204)
  async updateGicStatus(
    @Param("gicGenRecordId") gicGenRecordId: string,
    @Body() dto: UpdateGicStatusDto,
  ) {
    await this.gicGenRecordService.updateGicStatus(gicGenRecordId, dto);
  }
}
