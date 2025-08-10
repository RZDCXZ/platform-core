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
import { Response } from "express";

import { RequestWithPassport } from "@repo/shared-module/auth/dto/passport-request.dto";

import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { errCodes } from "src/common";

import { CreateFigurineDto } from "./dto/create-figurine.dto";
import { ListFigurineQuery } from "./dto/list-figurine.dto";
import { UpdateFigurineDto } from "./dto/update-figurine.dto";
import { Figurine } from "./entities/figurine.entity";
import { FigurineService } from "./figurine.service";

@ApiTags("figurines")
@ApiBearerAuth()
@Controller("figurines")
@UseInterceptors(ByWhoInterceptor)
export class FigurineController {
  constructor(private readonly figurineService: FigurineService) {}

  /**
   * Create figurines
   */
  @ApiOperation({ operationId: "createFigurine" })
  @ApiCreatedResponse({
    description: "The figurine has been successfully created.",
    type: Figurine,
  })
  @Post()
  create(@Body() createDto: CreateFigurineDto) {
    return this.figurineService.create(createDto);
  }

  /**
   * List figurines
   */
  @ApiOperation({ operationId: "listFigurine" })
  @ApiOkResponse({
    description: "A paged array of figurine.",
    type: [Figurine],
  })
  @Get()
  async list(@Query() query: ListFigurineQuery, @Res() res: Response) {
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
   * Find figurine by id
   */
  @ApiOperation({ operationId: "getFigurine" })
  @ApiOkResponse({
    description: "The figurine with expected id.",
    type: Figurine,
  })
  @Get(":figurineId")
  async get(@Param("figurineId") figurineId: string) {
    const figurine = await this.figurineService.get(figurineId);
    if (!figurine)
      throw new NotFoundException({
        code: errCodes.FIGURINE_NOT_FOUND,
        message: `Figurine ${figurineId} not found.`,
        details: [
          {
            field: "figurineId",
            message: `Figurine ${figurineId} not found.`,
          },
        ],
      });
    return figurine;
  }

  /**
   * Update figurine
   */
  @ApiOperation({ operationId: "updateFigurine" })
  @ApiOkResponse({
    description: "The figurine updated.",
    type: Figurine,
  })
  @Patch(":figurineId")
  async update(
    @Req() req: RequestWithPassport,
    @Param("figurineId") figurineId: string,
    @Body() updateDto: UpdateFigurineDto,
  ) {
    const figurine = await this.figurineService.update(figurineId, updateDto);
    if (!figurine)
      throw new NotFoundException({
        code: errCodes.NOT_FOUND,
        message: `Figurine ${figurineId} not found.`,
        details: [
          {
            field: "figurineId",
            message: `Figurine ${figurineId} not found.`,
          },
        ],
      });
    return figurine;
  }

  /**
   * Delete figurine
   */
  @ApiOperation({ operationId: "deleteFigurine" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":figurineId")
  async delete(@Param("figurineId") figurineId: string) {
    await this.figurineService.delete(figurineId);
  }
}
