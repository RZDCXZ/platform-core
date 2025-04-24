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

import { CampaignService } from "src/campaign";
import { errCodes } from "src/common";

import { DeviceGiftCardService } from "./device-gift-card.service";
import { CreateDeviceGiftCardDto } from "./dto/create-device-gift-card.dto";
import { ListDeviceGiftCardQuery } from "./dto/list-device-gift-card.dto";
import { UpdateDeviceGiftCardDto } from "./dto/update-device-gift-card.dto";
import { DeviceGiftCard } from "./entities/device-gift-card.entity";

@ApiTags("device-gift-cards")
@ApiBearerAuth()
@Controller("device-gift-cards")
export class DeviceGiftCardController {
  constructor(
    private readonly deviceGiftCardService: DeviceGiftCardService,
    private readonly campaignService: CampaignService,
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
   * Find DeviceGiftCard by id
   */
  @ApiOperation({ operationId: "getDeviceGiftCard" })
  @ApiOkResponse({
    description: "The deviceGiftCard with expected id.",
    type: DeviceGiftCard,
  })
  @Get(":deviceGiftCardId")
  async get(@Param("deviceGiftCardId") deviceGiftCardId: string) {
    const deviceGiftCard =
      await this.deviceGiftCardService.get(deviceGiftCardId);
    if (!deviceGiftCard)
      throw new NotFoundException({
        code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
        message: `DeviceGiftCard ${deviceGiftCardId} not found.`,
        details: [
          {
            field: "deviceGiftCardId",
            message: `DeviceGiftCard ${deviceGiftCardId} not found.`,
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
  @Patch(":deviceGiftCardId")
  async update(
    @Param("deviceGiftCardId") deviceGiftCardId: string,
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
    }

    const deviceGiftCard = await this.deviceGiftCardService.update(
      deviceGiftCardId,
      updateDto,
    );
    if (!deviceGiftCard)
      throw new NotFoundException({
        code: errCodes.DEVICE_GIFT_CARD_NOT_FOUND,
        message: `DeviceGiftCard ${deviceGiftCardId} not found.`,
        details: [
          {
            field: "deviceGiftCardId",
            message: `DeviceGiftCard ${deviceGiftCardId} not found.`,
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
  @Delete(":deviceGiftCardId")
  async delete(@Param("deviceGiftCardId") deviceGiftCardId: string) {
    await this.deviceGiftCardService.delete(deviceGiftCardId);
  }
}
