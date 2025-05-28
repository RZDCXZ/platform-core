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

import { RequestWithPassport } from "src/auth";
import { errCodes } from "src/common";

import { CreateFigurineCardDto } from "./dto/create-figurine-card.dto";
import { ListFigurineCardQuery } from "./dto/list-figurine-card.dto";
import { FigurineCard } from "./entities/figurine-card.entity";
import { FigurineCardService } from "./figurine-card.service";

@ApiTags("figurineCards")
@ApiBearerAuth()
@Controller("figurine-cards")
export class FigurineCardController {
  constructor(private readonly figurineService: FigurineCardService) {}

  /**
   * Create figurineCards
   */
  @ApiOperation({ operationId: "createFigurineCard" })
  @ApiCreatedResponse({
    description: "The figurine Card has been successfully created.",
    type: FigurineCard,
  })
  @Post()
  create(
    @Req() req: RequestWithPassport,
    @Body() createDto: CreateFigurineCardDto,
  ) {
    return this.figurineService.create(req.user.subject, createDto);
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
    const data = await this.figurineService.list(query);

    if (query._count) {
      const count = await this.figurineService.count(query);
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
    const figurine = await this.figurineService.getByIdOrCode(searchCriteria);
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
   * Delete figurineCard
   */
  @ApiOperation({ operationId: "deleteFigurineCard" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    await this.figurineService.deleteByIdOrCode(searchCriteria);
  }
}
