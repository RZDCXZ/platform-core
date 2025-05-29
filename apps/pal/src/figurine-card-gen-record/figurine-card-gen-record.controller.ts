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

import { CreateFigurineCardGenRecordDto } from "./dto/create-figurine-card-gen-record.dto";
import { ListFigurineCardGenRecordQuery } from "./dto/list-figurine-card-gen-record.dto";
import { FigurineCardGenRecord } from "./entities/figurine-card-gen-record.entity";
import { FigurineCardGenRecordService } from "./figurine-card-gen-record.service";

@ApiTags("FigurineCardGenRecords")
@ApiBearerAuth()
@Controller("figurine-cards-gen-records")
export class FigurineCardGenRecordController {
  constructor(
    private readonly figurineCardGenRecordService: FigurineCardGenRecordService,
  ) {}

  /**
   * generate FigurineCardGenRecords
   */
  @ApiOperation({ operationId: "createFigurineCardGenRecord" })
  @ApiCreatedResponse({
    description: "The figurine card gen record has been successfully created.",
    type: FigurineCardGenRecord,
  })
  @Post()
  create(
    @Req() req: RequestWithPassport,
    @Body() createDto: CreateFigurineCardGenRecordDto,
  ) {
    return this.figurineCardGenRecordService.create(
      req.user.subject,
      createDto,
    );
  }

  /**
   * List FigurineCardGenRecords
   */
  @ApiOperation({ operationId: "listFigurineCardGenRecord" })
  @ApiOkResponse({
    description: "A paged array of figurine  card gen records.",
    type: [FigurineCardGenRecord],
  })
  @Get()
  async list(
    @Query() query: ListFigurineCardGenRecordQuery,
    @Res() res: Response,
  ) {
    const data = await this.figurineCardGenRecordService.list(query);

    if (query._count) {
      const count = await this.figurineCardGenRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find FigurineCardGenRecord by id
   */
  @ApiOperation({ operationId: "getFigurineCardGenRecord" })
  @ApiOkResponse({
    description: "The figurine with expected id.",
    type: FigurineCardGenRecord,
  })
  @Get(":figurineCardGenRecordId")
  async get(@Param("figurineCardGenRecordId") figurineCardGenRecordId: string) {
    const figurineCardGenRecord = await this.figurineCardGenRecordService.get(
      figurineCardGenRecordId,
    );
    if (!figurineCardGenRecord)
      throw new NotFoundException({
        code: errCodes.FIGURINE_CARD_GEN_RECORD_NOT_FOUNDL,
        message: `FigurineCardGenRecord ${figurineCardGenRecordId} not found.`,
        details: [
          {
            field: "figurineCardGenRecordId",
            message: `FigurineCardGenRecord ${figurineCardGenRecordId} not found.`,
          },
        ],
      });
    return figurineCardGenRecord;
  }

  /**
   * Delete FigurineCardGenRecord
   */
  @ApiOperation({ operationId: "deleteFigurineCardGenRecord" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":figurineCardGenRecordId")
  async delete(
    @Param("figurineCardGenRecordId") figurineCardGenRecordId: string,
  ) {
    await this.figurineCardGenRecordService.delete(figurineCardGenRecordId);
  }
}
