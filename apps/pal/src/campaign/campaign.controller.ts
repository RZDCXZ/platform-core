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
import { PlanService } from "src/plan";

import { CampaignService } from "./campaign.service";
import { CreateCampaignDto } from "./dto/create-campaign.dto";
import { ListCampaignQuery } from "./dto/list-campaigns.dto";
import { SuggestGtmLabelsDto } from "./dto/suggest-gtm-labels.dto";
import { UpdateCampaignDto } from "./dto/update-campaign.dto";
import { Campaign } from "./entities/campaign.entity";

@ApiTags("campaigns")
@ApiBearerAuth()
@Controller("campaigns")
export class CampaignController {
  constructor(
    private readonly campaignService: CampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Suggest GTM labels
   */
  @ApiOperation({ operationId: "suggestGtmLabels" })
  @ApiOkResponse({
    description: "Suggest GTM labels based on campaign history.",
    type: [String],
  })
  @Get("@suggestGtmLabels")
  async suggestGtmLabels(
    @Query() queryDto: SuggestGtmLabelsDto,
    @Res() res: Response,
  ) {
    const labels = await this.campaignService.suggestGtmLabels(queryDto);

    if (queryDto._count) {
      const totalCount =
        await this.campaignService.countSuggestGtmLabels(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(labels);
    } else {
      res.json(labels);
    }
  }

  /**
   * Create campaign
   */
  @ApiOperation({ operationId: "createCampaign" })
  @ApiCreatedResponse({
    description: "The campaign has been successfully created.",
    type: Campaign,
  })
  @Post()
  async create(@Body() createDto: CreateCampaignDto) {
    const plan = await this.planService.get(createDto.planId);

    if (!plan) {
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `No plan with id ${createDto.planId} found`,
        details: [
          {
            field: "planId",
            message: `Plan ${createDto.planId} not found.`,
          },
        ],
      });
    }

    return this.campaignService.create(createDto);
  }

  /**
   * List campaigns
   */
  @ApiOperation({ operationId: "listCampaign" })
  @ApiOkResponse({
    description: "A paged array of campaign.",
    type: [Campaign],
  })
  @Get()
  async list(@Query() query: ListCampaignQuery, @Res() res: Response) {
    const data = await this.campaignService.list(query);

    if (query._count) {
      const count = await this.campaignService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find campaign by id
   */
  @ApiOperation({ operationId: "getCampaign" })
  @ApiOkResponse({
    description: "The campaign with expected id.",
    type: Campaign,
  })
  @Get(":campaignId")
  async get(@Param("campaignId") campaignId: string) {
    const campaign = await this.campaignService.get(campaignId);
    if (!campaign)
      throw new NotFoundException({
        code: errCodes.CAMPAIGN_NOT_FOUND,
        message: `Campaign ${campaignId} not found.`,
        details: [
          {
            field: "campaignId",
            message: `Campaign ${campaignId} not found.`,
          },
        ],
      });
    return campaign;
  }

  /**
   * Update campaign
   */
  @ApiOperation({ operationId: "updateCampaign" })
  @ApiOkResponse({
    description: "The campaign updated.",
    type: Campaign,
  })
  @Patch(":campaignId")
  async update(
    @Param("campaignId") campaignId: string,
    @Body() updateDto: UpdateCampaignDto,
  ) {
    if (updateDto.planId) {
      const plan = await this.planService.get(updateDto.planId);

      if (!plan) {
        throw new NotFoundException({
          code: errCodes.PLAN_NOT_FOUND,
          message: `No plan with id ${updateDto.planId} found`,
          details: [
            {
              field: "planId",
              message: `Plan ${updateDto.planId} not found.`,
            },
          ],
        });
      }
    }
    const campaign = await this.campaignService.update(campaignId, updateDto);
    if (!campaign)
      throw new NotFoundException({
        code: errCodes.CAMPAIGN_NOT_FOUND,
        message: `Campaign ${campaignId} not found.`,
        details: [
          {
            field: "campaignId",
            message: `Campaign ${campaignId} not found.`,
          },
        ],
      });
    return campaign;
  }

  /**
   * Delete campaign
   */
  @ApiOperation({ operationId: "deleteCampaign" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":campaignId")
  async delete(@Param("campaignId") campaignId: string) {
    await this.campaignService.delete(campaignId);
  }
}
