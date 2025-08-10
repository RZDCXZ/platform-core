import { InjectQueue } from "@nestjs/bull";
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
  UseInterceptors,
} from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from "@nestjs/swagger";
import { Queue } from "bull";
import { Response } from "express";

import { ByWhoInterceptor } from "@repo/shared-module/auth/by-who.interceptor";
import { errCodes } from "src/common";
import {
  ACTION_LICENSE_IMPORT,
  JOB_LICENSE_IMPORT,
} from "src/config/constants";

import { CreateMIITLicenseDto } from "./dto/create-miit-license.dto";
import { ImportMIITLicenseDto } from "./dto/import-miit-license.dto";
import { ListMIITLicenseQuery } from "./dto/list-miit-license.dto";
import { UpdateMIITLicenseDto } from "./dto/update-miit-license.dto";
import { MIITLicense } from "./entities/miit-license.entity";
import { MIITLicenseService } from "./miit-license.service";

@ApiTags("miit-license")
@ApiBearerAuth()
@Controller("miit-licenses")
@UseInterceptors(ByWhoInterceptor)
export class MIITLicenseController {
  constructor(
    private readonly miitLicenseService: MIITLicenseService,
    @InjectQueue(JOB_LICENSE_IMPORT)
    private readonly licenseImportQueue: Queue,
  ) {}

  /**
   * Create MIIT license
   */
  @ApiOperation({ operationId: "createMIITLicense" })
  @ApiCreatedResponse({
    description: "The MIIT license has been successfully created.",
    type: MIITLicense,
    schema: {
      example: {
        _id: "507f1f77bcf86cd799439011",
        imei: "867322040001234",
        licenseNumber: "02-A123-201234",
        model: "HV-100A",
        createAt: "2023-01-01T00:00:00.000Z",
        updateAt: "2023-01-01T00:00:00.000Z",
        createBy: "507f1f77bcf86cd799439012",
        updateBy: "507f1f77bcf86cd799439012",
      },
    },
  })
  @ApiConflictResponse({
    description: "Conflict - IMEI or license number already exists.",
    schema: {
      example: {
        status: 409,
        code: "DUPLICATE",
        message:
          'E11000 duplicate key error collection: haivivi-local.miitlicenses index: imei_1 dup key: { imei: "867322040001234" }',
        details: [
          {
            message:
              'E11000 duplicate key error collection: haivivi-local.miitlicenses index: imei_1 dup key: { imei: "867322040001234" }',
            field: "imei",
          },
        ],
        timestamp: "2023-01-01T00:00:00.000Z",
        path: "/pms/v1/miit-licenses",
      },
    },
  })
  @Post()
  async create(@Body() createDto: CreateMIITLicenseDto) {
    return this.miitLicenseService.create(createDto);
  }

  /**
   * List MIIT licenses
   */
  @ApiOperation({ operationId: "listMIITLicenses" })
  @ApiOkResponse({
    description: "A paged array of MIIT licenses.",
    type: [MIITLicense],
  })
  @Get()
  async list(@Query() query: ListMIITLicenseQuery, @Res() res: Response) {
    const data = await this.miitLicenseService.list(query);

    if (query._count) {
      const count = await this.miitLicenseService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find MIIT license by search criteria
   */
  @ApiOperation({ operationId: "getMIITLicense" })
  @ApiParam({
    name: "searchCriteria",
    description:
      "Search criteria: MongoDB ObjectId or property:value format (e.g., imei:867322040001234)",
    example: "507f1f77bcf86cd799439011",
    schema: {
      oneOf: [
        {
          type: "string",
          pattern: "^[0-9a-fA-F]{24}$",
          example: "507f1f77bcf86cd799439011",
        },
        {
          type: "string",
          pattern: "^\\w+:.+$",
          example: "imei:867322040001234",
        },
      ],
    },
  })
  @ApiOkResponse({
    description: "The MIIT license with expected search criteria.",
    type: MIITLicense,
    schema: {
      example: {
        _id: "507f1f77bcf86cd799439011",
        imei: "867322040001234",
        licenseNumber: "02-A123-201234",
        model: "HV-100A",
        createAt: "2023-01-01T00:00:00.000Z",
        updateAt: "2023-01-01T00:00:00.000Z",
        createBy: "507f1f77bcf86cd799439012",
        updateBy: "507f1f77bcf86cd799439012",
      },
    },
  })
  @ApiNotFoundResponse({
    description: "MIIT license not found.",
    schema: {
      example: {
        status: 404,
        code: "MIIT_LICENSE_NOT_FOUND",
        message: "MIIT license 507f1f77bcf86cd799439011 not found.",
        details: [
          {
            message: "MIIT license 507f1f77bcf86cd799439011 not found.",
            field: "searchCriteria",
          },
        ],
        timestamp: "2023-01-01T00:00:00.000Z",
        path: "/pms/v1/miit-licenses/507f1f77bcf86cd799439011",
      },
    },
  })
  @Get(":searchCriteria")
  async get(@Param("searchCriteria") searchCriteria: string) {
    const miitLicense = await this.miitLicenseService.get(searchCriteria);
    if (!miitLicense)
      throw new NotFoundException({
        code: errCodes.MIIT_LICENSE_NOT_FOUND,
        message: `MIIT license ${searchCriteria} not found.`,
        details: [
          {
            message: `MIIT license ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return miitLicense;
  }

  /**
   * Update MIIT license
   */
  @ApiOperation({ operationId: "updateMIITLicense" })
  @ApiParam({
    name: "searchCriteria",
    description:
      "Search criteria: MongoDB ObjectId or property:value format (e.g., imei:867322040001234)",
    example: "507f1f77bcf86cd799439011",
    schema: {
      oneOf: [
        {
          type: "string",
          pattern: "^[0-9a-fA-F]{24}$",
          example: "507f1f77bcf86cd799439011",
        },
        {
          type: "string",
          pattern: "^\\w+:.+$",
          example: "imei:867322040001234",
        },
      ],
    },
  })
  @ApiOkResponse({
    description: "The MIIT license updated.",
    type: MIITLicense,
    schema: {
      example: {
        _id: "507f1f77bcf86cd799439011",
        imei: "867322040001234",
        licenseNumber: "02-A123-201234",
        model: "HV-100B", // Updated field
        createAt: "2023-01-01T00:00:00.000Z",
        updateAt: "2023-01-01T01:00:00.000Z", // Updated timestamp
        createBy: "507f1f77bcf86cd799439012",
        updateBy: "507f1f77bcf86cd799439013", // Updated by different user
      },
    },
  })
  @ApiNotFoundResponse({
    description: "MIIT license not found.",
    schema: {
      example: {
        status: 404,
        code: "MIIT_LICENSE_NOT_FOUND",
        message: "MIIT license 507f1f77bcf86cd799439011 not found.",
        details: [
          {
            message: "MIIT license 507f1f77bcf86cd799439011 not found.",
            field: "searchCriteria",
          },
        ],
        timestamp: "2023-01-01T00:00:00.000Z",
        path: "/pms/v1/miit-licenses/507f1f77bcf86cd799439011",
      },
    },
  })
  @ApiConflictResponse({
    description: "Conflict - IMEI or license number already exists.",
    schema: {
      example: {
        status: 409,
        code: "DUPLICATE",
        message:
          'E11000 duplicate key error collection: haivivi-local.miitlicenses index: imei_1 dup key: { imei: "867322040001234" }',
        details: [
          {
            message:
              'E11000 duplicate key error collection: haivivi-local.miitlicenses index: imei_1 dup key: { imei: "867322040001234" }',
            field: "imei",
          },
        ],
        timestamp: "2023-01-01T00:00:00.000Z",
        path: "/pms/v1/miit-licenses/507f1f77bcf86cd799439011",
      },
    },
  })
  @Patch(":searchCriteria")
  async update(
    @Param("searchCriteria") searchCriteria: string,
    @Body() updateDto: UpdateMIITLicenseDto,
  ) {
    const miitLicense = await this.miitLicenseService.update(
      searchCriteria,
      updateDto,
    );
    if (!miitLicense)
      throw new NotFoundException({
        code: errCodes.MIIT_LICENSE_NOT_FOUND,
        message: `MIIT license ${searchCriteria} not found.`,
        details: [
          {
            message: `MIIT license ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
    return miitLicense;
  }

  /**
   * Import MIIT licenses
   */
  @ApiOperation({ operationId: "importMIITLicenses" })
  @ApiNoContentResponse({
    description: "The license import job has been successfully add to queue.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Post("@import")
  async import(@Body() importDto: ImportMIITLicenseDto) {
    const { licenseImportRecordId } = importDto;
    await this.licenseImportQueue.add(
      ACTION_LICENSE_IMPORT,
      licenseImportRecordId,
    );
  }

  /**
   * Delete MIIT license
   */
  @ApiOperation({ operationId: "deleteMIITLicense" })
  @ApiParam({
    name: "searchCriteria",
    description:
      "Search criteria: MongoDB ObjectId or property:value format (e.g., imei:867322040001234)",
    example: "507f1f77bcf86cd799439011",
    schema: {
      oneOf: [
        {
          type: "string",
          pattern: "^[0-9a-fA-F]{24}$",
          example: "507f1f77bcf86cd799439011",
        },
        {
          type: "string",
          pattern: "^\\w+:.+$",
          example: "imei:867322040001234",
        },
      ],
    },
  })
  @ApiNoContentResponse({
    description: "MIIT license successfully deleted. No content returned.",
  })
  @ApiNotFoundResponse({
    description: "MIIT license not found.",
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":searchCriteria")
  async delete(@Param("searchCriteria") searchCriteria: string) {
    const miitLicense = await this.miitLicenseService.delete(searchCriteria);
    if (!miitLicense)
      throw new NotFoundException({
        code: errCodes.MIIT_LICENSE_NOT_FOUND,
        message: `MIIT license ${searchCriteria} not found.`,
        details: [
          {
            message: `MIIT license ${searchCriteria} not found.`,
            field: "searchCriteria",
          },
        ],
      });
  }
}
