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
  Put,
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

import { CreateResellerDto } from "./dto/create-reseller.dto";
import { ListResellerQuery } from "./dto/list-reseller.dto";
import { UpdateResellerDto } from "./dto/update-reseller.dto";
import { Reseller } from "./entities/reseller.entity";
import { ResellerService } from "./reseller.service";

@ApiTags("reseller")
@ApiBearerAuth()
@Controller("resellers")
export class ResellerController {
  constructor(private readonly resellerService: ResellerService) {}

  /**
   * Create reseller
   */
  @ApiOperation({ operationId: "createReseller" })
  @ApiCreatedResponse({
    description: "The reseller has been successfully created.",
    type: Reseller,
  })
  @Post()
  create(@Body() createDto: CreateResellerDto) {
    return this.resellerService.create(createDto);
  }

  /**
   * List reseller
   */
  @ApiOperation({ operationId: "listReseller" })
  @ApiOkResponse({
    description: "A paged array of reseller.",
    type: [Reseller],
  })
  @Get()
  async list(@Query() query: ListResellerQuery, @Res() res: Response) {
    const data = await this.resellerService.list(query);

    if (query._count) {
      const count = await this.resellerService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find reseller by id
   */
  @ApiOperation({ operationId: "getReseller" })
  @ApiOkResponse({
    description: "The reseller with expected id.",
    type: Reseller,
  })
  @Get(":resellerId")
  async get(@Param("resellerId") resellerId: string) {
    const reseller = await this.resellerService.get(resellerId);
    if (!reseller)
      throw new NotFoundException({
        code: errCodes.RESELLER_NOT_FOUND,
        message: `reseller ${resellerId} not found.`,
        details: [
          {
            message: `reseller ${resellerId} not found.`,
            field: "resellerId",
          },
        ],
      });
    return reseller;
  }

  /**
   * Update reseller
   */
  @ApiOperation({ operationId: "updateReseller" })
  @ApiOkResponse({
    description: "The reseller updated.",
    type: Reseller,
  })
  @Patch(":resellerId")
  async update(
    @Param("resellerId") resellerId: string,
    @Body() updateDto: UpdateResellerDto,
  ) {
    const reseller = await this.resellerService.update(resellerId, updateDto);
    if (!reseller)
      throw new NotFoundException({
        code: errCodes.RESELLER_NOT_FOUND,
        message: `reseller ${resellerId} not found.`,
        details: [
          {
            message: `reseller ${resellerId} not found.`,
            field: "resellerId",
          },
        ],
      });
    return reseller;
  }

  /**
   * Upsert reseller
   */
  @ApiOperation({ operationId: "upsertReseller" })
  @ApiCreatedResponse({
    description: "The reseller has been successfully upserted.",
    type: Reseller,
  })
  @Put()
  upsert(@Body() upsertDto: CreateResellerDto): Promise<Reseller> {
    return this.resellerService.upsert(upsertDto);
  }

  /**
   * Delete reseller
   */
  @ApiOperation({ operationId: "deleteReseller" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":resellerId")
  async delete(@Param("resellerId") resellerId: string) {
    await this.resellerService.delete(resellerId);
  }
}
