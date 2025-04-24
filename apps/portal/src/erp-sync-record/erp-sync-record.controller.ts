import { syncErpRecord } from "@haivivi/pms-sdk-ts-fetch";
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
import { PartnerService } from "src/partner";

import { CreateERPSyncRecordDto } from "./dto/create-erp-sync-record.dto";
import { ListERPSyncRecordQuery } from "./dto/list-erp-sync-record.dto";
import { UpdateERPSyncRecordDto } from "./dto/update-erp-sync-record.dto";
import { ERPSyncRecord } from "./entities/erp-sync-record.entity";
import { ERPSyncRecordService } from "./erp-sync-record.service";

@ApiTags("erp-sync-record")
@ApiBearerAuth()
@Controller("erp-sync-records")
export class ERPSyncRecordController {
  constructor(
    private readonly erpSyncRecordService: ERPSyncRecordService,
    private readonly partnerService: PartnerService,
  ) {}

  /**
   * Create sync record
   */
  @ApiOperation({ operationId: "createERPSyncRecord" })
  @ApiCreatedResponse({
    description: "Create ERP sync record.",
    type: ERPSyncRecord,
  })
  @Post()
  async create(@Body() createDto: CreateERPSyncRecordDto) {
    const partner = await this.partnerService.get(createDto.partnerId);
    if (!partner) {
      throw new NotFoundException({
        code: errCodes.PARTNER_NOT_FOUND,
        message: `Partner ${createDto.partnerId} not found.`,
        details: [
          {
            field: "partnerId",
            message: `Partner ${createDto.partnerId} not found.`,
          },
        ],
      });
    }
    const record = await this.erpSyncRecordService.create(createDto);
    await syncErpRecord({ body: { erpSyncRecordId: record.id } });
    return record;
  }

  /**
   * List sync records
   */
  @ApiOperation({ operationId: "listERPSyncRecord" })
  @ApiOkResponse({
    description: "List ERP sync records.",
    type: [ERPSyncRecord],
  })
  @Get()
  async list(@Query() query: ListERPSyncRecordQuery, @Res() res: Response) {
    const data = await this.erpSyncRecordService.list(query);

    if (query._count) {
      const count = await this.erpSyncRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find sync record by id
   */
  @ApiOperation({ operationId: "getERPSyncRecord" })
  @ApiOkResponse({
    description: "Get ERP sync record by id.",
    type: ERPSyncRecord,
  })
  @Get(":recordId")
  async get(@Param("recordId") recordId: string) {
    const record = await this.erpSyncRecordService.get(recordId);
    if (!record)
      throw new NotFoundException({
        code: errCodes.ERP_SYNC_RECORD_NOT_FOUND,
        message: `ERPSyncRecord ${recordId} not found.`,
        details: [
          {
            field: "recordId",
            message: `ERPSyncRecord ${recordId} not found.`,
          },
        ],
      });
    return record;
  }

  /**
   * Update sync record
   */
  @ApiOperation({ operationId: "updateERPSyncRecord" })
  @ApiOkResponse({
    description: "Update ERP sync record.",
    type: ERPSyncRecord,
  })
  @Patch(":recordId")
  async update(
    @Param("recordId") recordId: string,
    @Body() updateDto: UpdateERPSyncRecordDto,
  ) {
    if (updateDto.partnerId) {
      const partner = await this.partnerService.get(updateDto.partnerId);
      if (!partner) {
        throw new NotFoundException({
          code: errCodes.PARTNER_NOT_FOUND,
          message: `Partner ${updateDto.partnerId} not found.`,
          details: [
            {
              field: "partnerId",
              message: `Partner ${updateDto.partnerId} not found.`,
            },
          ],
        });
      }
    }

    const record = await this.erpSyncRecordService.update(recordId, updateDto);
    if (!record)
      throw new NotFoundException({
        code: errCodes.ERP_SYNC_RECORD_NOT_FOUND,
        message: `ERPSyncRecord ${recordId} not found.`,
        details: [
          {
            field: "recordId",
            message: `ERPSyncRecord ${recordId} not found.`,
          },
        ],
      });
    return record;
  }

  /**
   * Delete sync record
   */
  @ApiOperation({ operationId: "deleteERPSyncRecord" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":recordId")
  async delete(@Param("recordId") recordId: string) {
    await this.erpSyncRecordService.delete(recordId);
  }
}
