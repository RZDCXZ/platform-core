import { importMiitLicenses } from "@haivivi/pms-sdk-ts-fetch";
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

import { CreateLicenseImportRecordDto } from "./dto/create-license-import-record.dto";
import { ListLicenseImportRecordQuery } from "./dto/list-license-import-record.dto";
import { UpdateLicenseImportRecordDto } from "./dto/update-license-import-record.dto";
import { LicenseImportRecord } from "./entities/license-import-record.entity";
import { LicenseImportRecordService } from "./license-import-record.service";

@ApiTags("license-import-record")
@ApiBearerAuth()
@Controller("license-import-records")
export class LicenseImportRecordController {
  constructor(
    private readonly licenseImportRecordService: LicenseImportRecordService,
    private readonly partnerService: PartnerService,
  ) {}

  /**
   * Create license import record
   */
  @ApiOperation({ operationId: "createLicenseImportRecord" })
  @ApiCreatedResponse({
    description: "Create license import record.",
    type: LicenseImportRecord,
  })
  @Post()
  async create(@Body() createDto: CreateLicenseImportRecordDto) {
    const partner = await this.partnerService.get(createDto.partner);
    if (!partner) {
      throw new NotFoundException({
        code: errCodes.PARTNER_NOT_FOUND,
        message: `Partner ${createDto.partner} not found.`,
        details: [
          {
            field: "partnerId",
            message: `Partner ${createDto.partner} not found.`,
          },
        ],
      });
    }
    const record = await this.licenseImportRecordService.create(createDto);
    await importMiitLicenses({ body: { licenseImportRecordId: record.id } });
    return record;
  }

  /**
   * List license import records
   */
  @ApiOperation({ operationId: "listLicenseImportRecord" })
  @ApiOkResponse({
    description: "List license import records.",
    type: [LicenseImportRecord],
  })
  @Get()
  async list(
    @Query() query: ListLicenseImportRecordQuery,
    @Res() res: Response,
  ) {
    const data = await this.licenseImportRecordService.list(query);

    if (query._count) {
      const count = await this.licenseImportRecordService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find license import record by id
   */
  @ApiOperation({ operationId: "getLicenseImportRecord" })
  @ApiOkResponse({
    description: "Get license import record by id.",
    type: LicenseImportRecord,
  })
  @Get(":recordId")
  async get(@Param("recordId") recordId: string) {
    const record = await this.licenseImportRecordService.get(recordId);
    if (!record)
      throw new NotFoundException({
        code: errCodes.LICENSE_IMPORT_RECORD_NOT_FOUND,
        message: `LicenseImportRecord ${recordId} not found.`,
        details: [
          {
            field: "recordId",
            message: `LicenseImportRecord ${recordId} not found.`,
          },
        ],
      });
    return record;
  }

  /**
   * Update license import record
   */
  @ApiOperation({ operationId: "updateLicenseImportRecord" })
  @ApiOkResponse({
    description: "Update license import record.",
    type: LicenseImportRecord,
  })
  @Patch(":recordId")
  async update(
    @Param("recordId") recordId: string,
    @Body() updateDto: UpdateLicenseImportRecordDto,
  ) {
    if (updateDto.partner) {
      const partner = await this.partnerService.get(updateDto.partner);
      if (!partner) {
        throw new NotFoundException({
          code: errCodes.PARTNER_NOT_FOUND,
          message: `Partner ${updateDto.partner} not found.`,
          details: [
            {
              field: "partnerId",
              message: `Partner ${updateDto.partner} not found.`,
            },
          ],
        });
      }
    }

    const record = await this.licenseImportRecordService.update(
      recordId,
      updateDto,
    );
    if (!record)
      throw new NotFoundException({
        code: errCodes.LICENSE_IMPORT_RECORD_NOT_FOUND,
        message: `LicenseImportRecord ${recordId} not found.`,
        details: [
          {
            field: "recordId",
            message: `LicenseImportRecord ${recordId} not found.`,
          },
        ],
      });
    return record;
  }

  /**
   * Delete license import record
   */
  @ApiOperation({ operationId: "deleteLicenseImportRecord" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":recordId")
  async delete(@Param("recordId") recordId: string) {
    await this.licenseImportRecordService.delete(recordId);
  }
}
