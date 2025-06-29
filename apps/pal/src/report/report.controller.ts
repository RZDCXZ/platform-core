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
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Response } from "express";

import { errCodes } from "src/common";
import { DeviceLogType } from "src/device-log";
import { DeviceLogInterceptor } from "src/device-log/device-log.interceptor";
import { CreateDeviceLogVdReportCreatedDto } from "src/device-log/dto/create-device-log-vd-report-created.dto";
import { LogRecord, setDeviceLogContext } from "src/lib/log";

import { CreateReportDto } from "./dto/create-report.dto";
import { ListReportQuery } from "./dto/list-report.dto";
import { UpdateReportDto } from "./dto/update-report.dto";
import { Report } from "./entities/report.entity";
import { ReportService } from "./report.service";

@ApiTags("reports")
@ApiBearerAuth()
@Controller("reports")
@UseInterceptors(DeviceLogInterceptor)
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  /**
   * Create report
   */
  @ApiOperation({ operationId: "createReport" })
  @ApiCreatedResponse({
    description: "The report has been successfully created.",
    type: Report,
  })
  @Post()
  create(@Body() createDto: CreateReportDto) {
    return this.reportService.create(createDto);
  }

  /**
   * List reports
   */
  @ApiOperation({ operationId: "listReports" })
  @ApiOkResponse({
    description: "A paged array of reports.",
    type: [Report],
  })
  @Get()
  async list(@Query() query: ListReportQuery, @Res() res: Response) {
    const data = await this.reportService.list(query);

    if (query._count) {
      const count = await this.reportService.count(query);
      res.set({ "X-Total-Count": count.toString() }).json(data);
    } else {
      res.json(data);
    }

    return data;
  }

  /**
   * Find report by id
   */
  @ApiOperation({ operationId: "getReport" })
  @ApiOkResponse({
    description: "The report with expected id.",
    type: Report,
  })
  @Get(":reportId")
  async get(@Param("reportId") reportId: string) {
    const report = await this.reportService.get(reportId);
    if (!report)
      throw new NotFoundException({
        code: errCodes.REPORT_NOT_FOUND,
        message: `Report ${reportId} not found.`,
        details: [
          {
            field: "reportId",
            message: `Report ${reportId} not found.`,
          },
        ],
      });
    return report;
  }

  /**
   * Update report
   */
  @ApiOperation({ operationId: "updateReport" })
  @ApiOkResponse({
    description: "The report updated.",
    type: Report,
  })
  @Patch(":reportId")
  async update(
    @Param("reportId") reportId: string,
    @Body() updateDto: UpdateReportDto,
  ) {
    const report = await this.reportService.update(reportId, updateDto);
    if (!report)
      throw new NotFoundException({
        code: errCodes.REPORT_NOT_FOUND,
        message: `Report ${reportId} not found.`,
        details: [
          {
            field: "reportId",
            message: `Report ${reportId} not found.`,
          },
        ],
      });
    return report;
  }

  /**
   * Delete report
   */
  @ApiOperation({ operationId: "deleteReport" })
  @ApiNoContentResponse({ description: "No content." })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(":reportId")
  async delete(@Param("reportId") reportId: string) {
    await this.reportService.delete(reportId);
  }

  /**
   * Release report
   */
  @ApiOperation({ operationId: "releaseReport" })
  @ApiNoContentResponse({
    description: "The report is released.",
    type: Report,
  })
  @HttpCode(HttpStatus.OK)
  @Post(":reportId/@release")
  @LogRecord({ type: DeviceLogType.VD_REPORT_CREATED })
  async release(@Param("reportId") reportId: string, @Res() res: Response) {
    const report = await this.reportService.release(reportId);
    const deviceLogContext: Omit<
      CreateDeviceLogVdReportCreatedDto,
      "userId" | "source"
    > = {
      userIds: [report.virtualDevice?.uid],
      virtualDeviceIds: [report.virtualDevice?.id],
      gearIds: [report.virtualDevice?.gearId],
      characterIds: [report.virtualDevice?.characterId],
      chatTopicIds: [report.virtualDevice?.chatTopicId],
      payload: {
        virtualDeviceId: report.virtualDevice?.id,
        reportId: report.id,
      },
    };
    setDeviceLogContext(res, deviceLogContext);
    res.json(report);
    return report;
  }
}
