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
  Req,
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
import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { BaseDeleteDto } from "@repo/shared-module/common/mongo/mongo.dto";
import { Response } from "express";

import { CampaignService } from "src/campaign";
import { errCodes } from "src/common";
import { PlanService } from "src/plan";

import { DeviceGiftCardService } from "./device-gift-card.service";
import { CreateDeviceGiftCardDto } from "./dto/create-device-gift-card.dto";
import { ListDeviceGiftCardQuery } from "./dto/list-device-gift-card.dto";
import { SuggestTagsDto } from "./dto/suggest-tags.dto";
import { UpdateDeviceGiftCardDto } from "./dto/update-device-gift-card.dto";
import { DeviceGiftCard } from "./entities/device-gift-card.entity";

@ApiTags("device-gift-cards")
@ApiBearerAuth()
@Controller("device-gift-cards")
@UseInterceptors(ByWhoInterceptor)
export class DeviceGiftCardController {
  constructor(
    private readonly deviceGiftCardService: DeviceGiftCardService,
    private readonly campaignService: CampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Create DeviceGiftCard
   */
  @ApiOperation({ operationId: "createDeviceGiftCard" })
  @ApiCreatedResponse({
    description: "The deviceGiftCard has been successfully created.",
    type: DeviceGiftCard,
  })
  @Post()
  async create(@Body() createDto: CreateDeviceGiftCardDto) {
    const { campaignId } = createDto;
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
    const plan = await this.planService.get(campaign.freePlan.id);
    if (!plan)
      throw new NotFoundException({
        code: errCodes.PLAN_NOT_FOUND,
        message: `Plan ${campaign.freePlan.id} not found.`,
        details: [
          {
            field: "campaignId",
            message: `Plan ${campaign.freePlan.id} not found.`,
          },
        ],
      });

    return this.deviceGiftCardService.create(createDto, campaign.expireAt);
  }

  /**
   * List DeviceGiftCards
   */
  @ApiOperation({ operationId: "listDeviceGiftCards" })
  @ApiOkResponse({
    description: "A paged array of deviceGiftCards.",
    type: [DeviceGiftCard],
  })
  @Get()
  async list(@Query() query: ListDeviceGiftCardQuery, @Res() res: Response) {
    const data = await this.deviceGiftCardService.list(query);

    if (query._count) {
      const count = await this.deviceGiftCardService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get suggested tags
   */
  @ApiOperation({ operationId: "suggestDeviceGiftCardTags" })
  @ApiOkResponse({
    description: "Get suggested tags list.",
    type: [String],
  })
  @Get("@suggestTags")
  async suggestTags(@Query() queryDto: SuggestTagsDto, @Res() res: Response) {
    const tags = await this.deviceGiftCardService.suggestTags(queryDto);

    if (queryDto._count) {
      const totalCount =
        await this.deviceGiftCardService.countSuggestTags(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(tags);
    } else {
      res.json(tags);
    }
  }

  /**
   * Find DeviceGiftCard by id or code
   */
  @ApiOperation({ operationId: "getDeviceGiftCard" })
  @ApiOkResponse({
    description: "The deviceGiftCard with expected id or code.",
    type: DeviceGiftCard,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const deviceGiftCard =
      await this.deviceGiftCardService.getByIdOrCode(searchCriteria);
    if (!deviceGiftCard)
      throw new NotFoundException({
        code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
        message: `DeviceGiftCard ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `DeviceGiftCard ${searchCriteria} not found.`,
          },
        ],
      });
    return deviceGiftCard;
  }

  /**
   * Update DeviceGiftCard
   */
  @ApiOperation({ operationId: "updateDeviceGiftCard" })
  @ApiOkResponse({
    description: "The deviceGiftCard updated.",
    type: DeviceGiftCard,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateDeviceGiftCardDto,
  ) {
    const { campaignId } = updateDto;
    if (campaignId) {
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
      const plan = await this.planService.get(campaign.freePlan.id);
      if (!plan)
        throw new NotFoundException({
          code: errCodes.PLAN_NOT_FOUND,
          message: `Plan ${campaign.freePlan.id} not found.`,
          details: [
            {
              field: "campaignId",
              message: `Plan ${campaign.freePlan.id} not found.`,
            },
          ],
        });
    }

    const deviceGiftCard = await this.deviceGiftCardService.updateByIdOrCode(
      searchCriteria,
      updateDto,
    );
    if (!deviceGiftCard)
      throw new NotFoundException({
        code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
        message: `DeviceGiftCard ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `DeviceGiftCard ${searchCriteria} not found.`,
          },
        ],
      });
    return deviceGiftCard;
  }

  /**
   * Delete DeviceGiftCard
   */
  @ApiOperation({ operationId: "deleteDeviceGiftCard" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.deviceGiftCardService.deleteByIdOrCode(searchCriteria, dto);
  }

  /**
   * restore DeviceGiftCard
   */
  @ApiOperation({ operationId: "restoreDeviceGiftCard" })
  @ApiOkResponse({
    description: "Restore deviceGiftCard.",
    type: DeviceGiftCard,
  })
  @Post(":searchCriteria/@restore")
  async restore(@Param("searchCriteria") searchCriteria: string) {
    return this.deviceGiftCardService.restoreByIdOrCode(searchCriteria);
  }
}
