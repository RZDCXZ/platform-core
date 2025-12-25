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

import { CreateGeneralCampaignDto } from "./dto/create-general-campaign.dto";
import { ListGeneralCampaignQuery } from "./dto/list-general-campaigns.dto";
import { SuggestGeneralCampaignGtmLabelsDto } from "./dto/suggest-gtm-labels.dto";
import { UpdateGeneralCampaignDto } from "./dto/update-general-campaign.dto";
import { GeneralCampaign } from "./entities/general-campaign.entity";
import { GeneralCampaignService } from "./general-campaign.service";

@ApiTags("general-campaigns")
@ApiBearerAuth()
@Controller("general-campaigns")
export class GeneralCampaignController {
  constructor(
    private readonly generalCampaignService: GeneralCampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Suggest GTM labels
   */
  @ApiOperation({ operationId: "suggestGeneralCampaignGtmLabels" })
  @ApiOkResponse({
    description: "Suggest GTM labels based on campaign history.",
    type: [String],
  })
  @Get("@suggestGtmLabels")
  async suggestGtmLabels(
    @Query() queryDto: SuggestGeneralCampaignGtmLabelsDto,
    @Res() res: Response,
  ) {
    const labels = await this.generalCampaignService.suggestGtmLabels(queryDto);

    if (queryDto._count) {
      const totalCount =
        await this.generalCampaignService.countSuggestGtmLabels(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(labels);
    } else {
      res.json(labels);
    }
  }

  /**
   * Create general campaign
   */
  @ApiOperation({ operationId: "createGeneralCampaign" })
  @ApiCreatedResponse({
    description: "The general campaign has been successfully created.",
    type: GeneralCampaign,
  })
  @Post()
  async create(@Body() createDto: CreateGeneralCampaignDto) {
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

    return this.generalCampaignService.create(createDto);
  }

  /**
   * List general campaigns
   */
  @ApiOperation({ operationId: "listGeneralCampaign" })
  @ApiOkResponse({
    description: "A paged array of general campaign.",
    type: [GeneralCampaign],
  })
  @Get()
  async list(@Query() query: ListGeneralCampaignQuery, @Res() res: Response) {
    const data = await this.generalCampaignService.list(query);

    if (query._count) {
      const count = await this.generalCampaignService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find general campaign by id
   */
  @ApiOperation({ operationId: "getGeneralCampaign" })
  @ApiOkResponse({
    description: "The general campaign with expected id.",
    type: GeneralCampaign,
  })
  @Get(":generalCampaignId")
  async get(@Param("generalCampaignId") generalCampaignId: string) {
    const campaign = await this.generalCampaignService.get(generalCampaignId);
    if (!campaign)
      throw new NotFoundException({
        code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
        message: `General Campaign ${generalCampaignId} not found.`,
        details: [
          {
            field: "generalCampaignId",
            message: `General Campaign ${generalCampaignId} not found.`,
          },
        ],
      });
    return campaign;
  }

  /**
   * Update general campaign
   */
  @ApiOperation({ operationId: "updateGeneralCampaign" })
  @ApiOkResponse({
    description: "The general campaign updated.",
    type: GeneralCampaign,
  })
  @Patch(":generalCampaignId")
  async update(
    @Param("generalCampaignId") generalCampaignId: string,
    @Body() updateDto: UpdateGeneralCampaignDto,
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
    const campaign = await this.generalCampaignService.update(
      generalCampaignId,
      updateDto,
    );
    if (!campaign)
      throw new NotFoundException({
        code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
        message: `General Campaign ${generalCampaignId} not found.`,
        details: [
          {
            field: "generalCampaignId",
            message: `General Campaign ${generalCampaignId} not found.`,
          },
        ],
      });
    return campaign;
  }

  /**
   * Delete general campaign
   */
  @ApiOperation({ operationId: "deleteGeneralCampaign" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":generalCampaignId")
  async delete(@Param("generalCampaignId") generalCampaignId: string) {
    await this.generalCampaignService.delete(generalCampaignId);
  }
}
