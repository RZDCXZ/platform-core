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

import { CampaignService } from "src/campaign";
import { errCodes } from "src/common";
import {
  JOB_DGC_GEN_RECORD,
  ACTION_DGC_GEN_RECORD,
} from "src/config/constants";
import { PlanService } from "src/plan";

import { DgcGenRecordService } from "./dgc-gen-record.service";
import { CreateDgcGenRecordDto } from "./dto/create-dgc-gen-record.dto";
import { ListDgcGenRecordQuery } from "./dto/list-dgc-gen-record.dto";
import { UpdateDgcGenRecordDto } from "./dto/update-dgc-gen-record.dto";
import { DgcGenRecord } from "./entities/dgc-gen-record.entity";

@ApiTags("dgc-gen-records")
@ApiBearerAuth()
@Controller("dgc-gen-records")
export class DgcGenRecordController {
  constructor(
    private readonly dgcGenRecordService: DgcGenRecordService,
    @InjectQueue(JOB_DGC_GEN_RECORD)
    private readonly dgcGenRecordQueue: Queue,
    private readonly campaignService: CampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Create dgc generation record
   */
  @ApiOperation({ operationId: "createDgcGenRecord" })
  @ApiCreatedResponse({
    description: "The dgc generation record has been successfully created.",
    type: DgcGenRecord,
  })
  @Post()
  async create(@Body() createDto: CreateDgcGenRecordDto) {
    const campaign = await this.campaignService.get(createDto.campaignId);
    if (!campaign) {
      throw new NotFoundException({
        code: errCodes.CAMPAIGN_NOT_FOUND,
        message: `Campaign ${createDto.campaignId} not found.`,
        details: [
          {
            message: `Campaign ${createDto.campaignId} not found.`,
            field: "campaignId",
          },
        ],
      });
    }
    const plan = await this.planService.get(campaign.freePlan.id);
    if (!plan) {
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `Plan ${campaign.freePlan.id} not found.`,
        details: [
          {
            message: `Plan ${campaign.freePlan.id} not found.`,
            field: "campaignId",
          },
        ],
      });
    }
    const dgcGenRecord = await this.dgcGenRecordService.create(createDto);

    await this.dgcGenRecordQueue.add(ACTION_DGC_GEN_RECORD, dgcGenRecord.id);

    return dgcGenRecord;
  }

  /**
   * List dgc generation records
   */
  @ApiOperation({ operationId: "listDgcGenRecords" })
  @ApiOkResponse({
    description: "A paged array of dgc generation records.",
    type: [DgcGenRecord],
  })
  @Get()
  async list(@Query() query: ListDgcGenRecordQuery, @Res() res: Response) {
    const data = await this.dgcGenRecordService.list(query);

    if (query._count) {
      const count = await this.dgcGenRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find dgc generation record by id
   */
  @ApiOperation({ operationId: "getDgcGenRecord" })
  @ApiOkResponse({
    description: "The dgc generation record with the expected id.",
    type: DgcGenRecord,
  })
  @Get(":dgcGenRecordId")
  async get(@Param("dgcGenRecordId") dgcGenRecordId: string) {
    const dgcGenRecord = await this.dgcGenRecordService.get(dgcGenRecordId);
    if (!dgcGenRecord)
      throw new NotFoundException({
        code: errCodes.DGC_GEN_RECORD_NOT_FOUND,
        message: `Dgc generation record ${dgcGenRecordId} not found.`,
        details: [
          {
            message: `Dgc generation record ${dgcGenRecordId} not found.`,
            field: "dgcGenRecordId",
          },
        ],
      });
    return dgcGenRecord;
  }

  /**
   * Update dgc generation record
   */
  @ApiOperation({ operationId: "updateDgcGenRecord" })
  @ApiOkResponse({
    description: "The dgc generation record updated.",
    type: DgcGenRecord,
  })
  @Patch(":dgcGenRecordId")
  async update(
    @Param("dgcGenRecordId") dgcGenRecordId: string,
    @Body() updateDto: UpdateDgcGenRecordDto,
  ) {
    if (updateDto.campaignId) {
      const campaign = await this.campaignService.get(updateDto.campaignId);
      if (!campaign) {
        throw new NotFoundException({
          code: errCodes.CAMPAIGN_NOT_FOUND,
          message: `Campaign ${updateDto.campaignId} not found.`,
          details: [
            {
              message: `Campaign ${updateDto.campaignId} not found.`,
              field: "campaignId",
            },
          ],
        });
      }
      const plan = await this.planService.get(campaign.freePlan.id);
      if (!plan) {
        throw new NotFoundException({
          code: errCodes.PLAN_NOT_FOUND,
          message: `Plan ${campaign.freePlan.id} not found.`,
          details: [
            {
              message: `Plan ${campaign.freePlan.id} not found.`,
              field: "campaignId",
            },
          ],
        });
      }
    }
    const dgcGenRecord = await this.dgcGenRecordService.update(
      dgcGenRecordId,
      updateDto,
    );
    if (!dgcGenRecord)
      throw new NotFoundException({
        code: errCodes.DEVICE_GEN_RECORD_NOT_FOUND,
        message: `Dgc generation record ${dgcGenRecordId} not found.`,
        details: [
          {
            message: `Dgc generation record ${dgcGenRecordId} not found.`,
            field: "dgcGenRecordId",
          },
        ],
      });
    return dgcGenRecord;
  }

  /**
   * Delete dgc generation record
   */
  @ApiOperation({ operationId: "deleteDgcGenRecord" })
  @ApiNoContentResponse({
    description: "The dgc generation record has been successfully deleted.",
  })
  @Delete(":dgcGenRecordId")
  @HttpCode(204)
  async delete(@Param("dgcGenRecordId") dgcGenRecordId: string) {
    await this.dgcGenRecordService.delete(dgcGenRecordId);
  }
}
