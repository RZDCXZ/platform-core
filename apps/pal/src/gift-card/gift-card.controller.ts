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

import { errCodes } from "src/common";
import { GeneralCampaignService } from "src/general-campaign";
import { PlanService } from "src/plan";

import { CreateGiftCardDto } from "./dto/create-gift-card.dto";
import { ListGiftCardQuery } from "./dto/list-gift-card.dto";
import { SuggestGiftCardTagsDto } from "./dto/suggest-tags.dto";
import { UpdateGiftCardDto } from "./dto/update-gift-card.dto";
import { GiftCard } from "./entities/gift-card.entity";
import { GiftCardService } from "./gift-card.service";

@ApiTags("gift-cards")
@ApiBearerAuth()
@Controller("gift-cards")
@UseInterceptors(ByWhoInterceptor)
export class GiftCardController {
  constructor(
    private readonly giftCardService: GiftCardService,
    private readonly generalCampaignService: GeneralCampaignService,
    private readonly planService: PlanService,
  ) {}

  /**
   * Create gift card
   */
  @ApiOperation({ operationId: "createGiftCard" })
  @ApiCreatedResponse({
    description: "The gift card has been successfully created.",
    type: GiftCard,
  })
  @Post()
  async create(@Body() createDto: CreateGiftCardDto) {
    const { generalCampaign } = createDto;
    const campaign = await this.generalCampaignService.get(generalCampaign);
    if (!campaign)
      throw new NotFoundException({
        code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
        message: `General campaign ${generalCampaign} not found.`,
        details: [
          {
            field: "generalCampaignId",
            message: `General campaign ${generalCampaign} not found.`,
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
            field: "generalCampaignId",
            message: `Plan ${campaign.freePlan.id} not found.`,
          },
        ],
      });

    return this.giftCardService.create(createDto, campaign.expireAt);
  }

  /**
   * List gift cards
   */
  @ApiOperation({ operationId: "listGiftCards" })
  @ApiOkResponse({
    description: "A paged array of gift cards.",
    type: [GiftCard],
  })
  @Get()
  async list(@Query() query: ListGiftCardQuery, @Res() res: Response) {
    const data = await this.giftCardService.list(query);

    if (query._count) {
      const count = await this.giftCardService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Get suggested tags
   */
  @ApiOperation({ operationId: "suggestGiftCardTags" })
  @ApiOkResponse({
    description: "Get suggested tags list.",
    type: [String],
  })
  @Get("@suggestTags")
  async suggestTags(
    @Query() queryDto: SuggestGiftCardTagsDto,
    @Res() res: Response,
  ) {
    const tags = await this.giftCardService.suggestTags(queryDto);

    if (queryDto._count) {
      const totalCount = await this.giftCardService.countSuggestTags(queryDto);
      res.set({ "X-Total-Count": totalCount.toString() }).json(tags);
    } else {
      res.json(tags);
    }
  }

  /**
   * Find gift card by id or code
   */
  @ApiOperation({ operationId: "getGiftCard" })
  @ApiOkResponse({
    description: "The gift card with expected id or code.",
    type: GiftCard,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const giftCard = await this.giftCardService.getByIdOrCode(searchCriteria);
    if (!giftCard)
      throw new NotFoundException({
        code: errCodes.GIFT_CARD_NOT_FOUND,
        message: `Gift card ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Gift card ${searchCriteria} not found.`,
          },
        ],
      });
    return giftCard;
  }

  /**
   * Update gift card
   */
  @ApiOperation({ operationId: "updateGiftCard" })
  @ApiOkResponse({
    description: "The gift card updated.",
    type: GiftCard,
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateGiftCardDto,
  ) {
    const { generalCampaign } = updateDto;
    if (generalCampaign) {
      const campaign = await this.generalCampaignService.get(generalCampaign);
      if (!campaign)
        throw new NotFoundException({
          code: errCodes.GENERAL_CAMPAIGN_NOT_FOUND,
          message: `General campaign ${generalCampaign} not found.`,
          details: [
            {
              field: "generalCampaignId",
              message: `General campaign ${generalCampaign} not found.`,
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
              field: "generalCampaignId",
              message: `Plan ${campaign.freePlan.id} not found.`,
            },
          ],
        });
    }

    const giftCard = await this.giftCardService.updateByIdOrCode(
      searchCriteria,
      updateDto,
    );
    if (!giftCard)
      throw new NotFoundException({
        code: errCodes.GIFT_CARD_NOT_FOUND,
        message: `Gift card ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Gift card ${searchCriteria} not found.`,
          },
        ],
      });
    return giftCard;
  }

  /**
   * Delete gift card
   */
  @ApiOperation({ operationId: "deleteGiftCard" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.giftCardService.deleteByIdOrCode(searchCriteria, dto);
  }

  /**
   * Restore gift card
   */
  @ApiOperation({ operationId: "restoreGiftCard" })
  @ApiOkResponse({
    description: "Restore gift card.",
    type: GiftCard,
  })
  @Post(":searchCriteria/@restore")
  async restore(@Param("searchCriteria") searchCriteria: string) {
    return this.giftCardService.restore(searchCriteria);
  }
}
