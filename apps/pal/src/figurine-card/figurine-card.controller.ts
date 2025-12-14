import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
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
import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";
import { BaseDeleteDto } from "@repo/shared-module/common/mongo/mongo.dto";
import { Response } from "express";

import { errCodes } from "src/common";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogUftChanedDto } from "src/device-log/dto/create-device-log-uft-chaned.dto";
import { DeviceLogType } from "src/device-log/entities/device-log.entity";
import { UftOwnershipChangedType } from "src/device-log/entities/payload-uft-chaned.entity";
import { LogRecord, setDeviceLogContext } from "src/lib/log";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
import { ListFigurineCardQuery } from "./dto/list-figurine-card.dto";
import { RedeemFigurineCardDto } from "./dto/redeem-figurine-card.dto";
import { FigurineCard } from "./entities/figurine-card.entity";
import { FigurineCardService } from "./figurine-card.service";

@ApiTags("figurineCards")
@ApiBearerAuth()
@Controller("figurine-cards")
@UseInterceptors(ByWhoInterceptor, DeviceLogInterceptor)
export class FigurineCardController {
  constructor(private readonly figurineCardService: FigurineCardService) {}

  /**
   * Create figurineCards
   */
  @ApiOperation({ operationId: "createFigurineCard" })
  @ApiCreatedResponse({
    description: "The figurine Card has been successfully created.",
    type: FigurineCard,
  })
  @Post()
  create(@Body() createDto: CreateFigurineCardDto) {
    return this.figurineCardService.create(createDto);
  }

  /**
   * List figurineCards
   */
  @ApiOperation({ operationId: "listFigurineCard" })
  @ApiOkResponse({
    description: "A paged array of figurine cards.",
    type: [FigurineCard],
  })
  @Get()
  async list(@Query() query: ListFigurineCardQuery, @Res() res: Response) {
    const data = await this.figurineCardService.list(query);

    if (query._count) {
      const count = await this.figurineCardService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find figurineCard by id
   */
  @ApiOperation({ operationId: "getFigurineCard" })
  @ApiOkResponse({
    description: "The figurine with expected id.",
    type: FigurineCard,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const figurine =
      await this.figurineCardService.getByIdOrCode(searchCriteria);
    if (!figurine)
      throw new NotFoundException({
        code: errCodes.FIGURINE_CARD_NOT_FOUND,
        message: `FigurineCard ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `FigurineCard ${searchCriteria} not found.`,
          },
        ],
      });
    return figurine;
  }

  /**
   * Redeem figurineCard by code
   */
  @ApiOperation({ operationId: "redeemFigurineCard" })
  @ApiOkResponse({
    description: "The card has been redeemed successfully",
    type: FigurineCard,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":searchCriteria/@redeem")
  @LogRecord({
    type: DeviceLogType.UFT_OWNERSHIP_CHANED,
  })
  async redeemByCode(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: RequestWithPassport,
    @Res() res: Response,
    @Body() body: RedeemFigurineCardDto,
  ) {
    const { palId, figurineCard } =
      await this.figurineCardService.redeemByIdOrCode(
        searchCriteria,
        req.user.subject,
        body,
      );

    const deviceLogContext: Omit<
      CreateDeviceLogUftChanedDto,
      "userId" | "source"
    > = {
      userIds: [figurineCard.useBy],
      userFigurineTokenIds: [figurineCard.uftId],
      characterIds: [figurineCard.figurine?.character?.id],
      payload: {
        type: UftOwnershipChangedType.MINT,
        owner: figurineCard.useBy,
        ownerPalId: palId,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(figurineCard);
    return figurineCard;
  }

  /**
   * Delete figurineCard
   */
  @ApiOperation({ operationId: "deleteFigurineCard" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(
    @Param("searchCriteria") searchCriteria: string,
    @Req() req: Request,
  ) {
    const dto = req.body as BaseDeleteDto;
    await this.figurineCardService.deleteByIdOrCode(searchCriteria, dto);
  }

  /**
   * restore figurineCard
   */
  @ApiOperation({ operationId: "restoreFigurineCard" })
  @ApiOkResponse({
    description: "Restore figurineCard.",
    type: FigurineCard,
  })
  @Post(":searchCriteria/@restore")
  async restore(@Param("searchCriteria") searchCriteria: string) {
    return this.figurineCardService.restoreByIdOrCode(searchCriteria);
  }
}
