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

import { CreateSeriesDto } from "./dto/create-series.dto";
import { ListSeriesQuery } from "./dto/list-series.dto";
import { UpdateSeriesDto } from "./dto/update-series.dto";
import { Series } from "./entities/series.entity";
import { SeriesService } from "./series.service";
@ApiTags("series")
@ApiBearerAuth()
@Controller("series")
export class SeriesController {
  constructor(private readonly seriesService: SeriesService) {}

  /**
   * Create series
   */
  @ApiOperation({ operationId: "createSeries" })
  @ApiCreatedResponse({
    description: "The series has been successfully created.",
    type: Series,
  })
  @Post()
  create(@Body() createDto: CreateSeriesDto) {
    return this.seriesService.create(createDto);
  }

  /**
   * List series
   */
  @ApiOperation({ operationId: "listSeries" })
  @ApiOkResponse({
    description: "A paged array of series.",
    type: [Series],
  })
  @Get()
  async list(@Query() query: ListSeriesQuery, @Res() res: Response) {
    const data = await this.seriesService.list(query);
    if (query._limit) {
      const count = await this.seriesService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }
    return data;
  }

  /**
   * Find series by expected condition
   */
  @ApiOperation({ operationId: "getSeries" })
  @ApiOkResponse({
    description: "The series with expected condition.",
    type: Series,
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const series = await this.seriesService.getIdOrCode(searchCriteria);
    if (!series) {
      throw new NotFoundException({
        code: errCodes.SERIES_NOT_FOUND,
        message: `Series ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Series ${searchCriteria} not found.`,
          },
        ],
      });
    }
    return series;
  }

  /**
   * Update series
   */
  @ApiOperation({ operationId: "updateSeries" })
  @ApiOkResponse({
    description: "The series updated.",
    type: Series,
  })
  @Patch(":seriesId")
  async update(
    @Param("seriesId") seriesId: string,
    @Body() updateDto: UpdateSeriesDto,
  ) {
    const series = await this.seriesService.update(seriesId, updateDto);
    if (!series) {
      throw new NotFoundException({
        code: errCodes.SERIES_NOT_FOUND,
        message: `Series ${seriesId} not found.`,
        details: [
          {
            field: "seriesId",
            message: `Series ${seriesId} not found.`,
          },
        ],
      });
    }
    return series;
  }

  /**
   * Delete series
   */
  @ApiOperation({ operationId: "deleteSeries" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":seriesId")
  async delete(@Param("seriesId") seriesId: string) {
    await this.seriesService.delete(seriesId);
  }
}
