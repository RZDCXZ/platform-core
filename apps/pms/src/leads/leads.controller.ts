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
import { Public } from "@repo/shared-module/common/metadata";
import { Response } from "express";

import { errCodes } from "src/common";

import { CreateLeadsDto } from "./dto/create-leads.dto";
import { ListLeadsQuery } from "./dto/list-leads.dto";
import { UpdateLeadsDto } from "./dto/update-leads.dto";
import { Leads } from "./entities/leads.entity";
import { LeadsService } from "./leads.service";

@ApiTags("leads")
@ApiBearerAuth()
@Controller("leads")
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  /**
   * Create leads
   */
  @ApiOperation({ operationId: "createLeads" })
  @ApiCreatedResponse({
    description: "The leads has been successfully created.",
    type: Leads,
  })
  @Post()
  @Public()
  create(@Body() createDto: CreateLeadsDto) {
    return this.leadsService.create(createDto);
  }

  /**
   * List leadss
   */
  @ApiOperation({ operationId: "listLeads" })
  @ApiOkResponse({
    description: "A paged array of leads.",
    type: [Leads],
  })
  @Get()
  async list(@Query() query: ListLeadsQuery, @Res() res: Response) {
    const data = await this.leadsService.list(query);

    if (query._count) {
      const count = await this.leadsService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find leads by id
   */
  @ApiOperation({ operationId: "getLeads" })
  @ApiOkResponse({
    description: "The leads with expected id.",
    type: Leads,
  })
  @Get(":leadsId")
  async get(@Param("leadsId") leadsId: string) {
    const Leads = await this.leadsService.get(leadsId);
    if (!Leads)
      throw new NotFoundException({
        code: errCodes.LEADS_NOT_FOUND,
        message: `Leads ${leadsId} not found.`,
        details: [
          {
            field: "leadsId",
            message: `Leads ${leadsId} not found.`,
          },
        ],
      });
    return Leads;
  }

  /**
   * Update leads
   */
  @ApiOperation({ operationId: "updateLeads" })
  @ApiOkResponse({
    description: "The leads updated.",
    type: Leads,
  })
  @Patch(":leadsId")
  async update(
    @Param("leadsId") leadsId: string,
    @Body() updateDto: UpdateLeadsDto,
  ) {
    const leads = await this.leadsService.update(leadsId, updateDto);
    if (!leads)
      throw new NotFoundException({
        code: errCodes.LEADS_NOT_FOUND,
        message: `Leads ${leadsId} not found.`,
        details: [
          {
            field: "leadsId",
            message: `Leads ${leadsId} not found.`,
          },
        ],
      });
    return leads;
  }

  /**
   * Delete leads
   */
  @ApiOperation({ operationId: "deleteLeads" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":leadsId")
  async delete(@Param("leadsId") leadsId: string) {
    await this.leadsService.delete(leadsId);
  }
}
