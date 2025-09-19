import { Report, ReportStatus } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { ReportBaseDoc } from "@repo/shared-module/report/entities/report.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsEnum, IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { PalAppVirtualDevice } from "src/virtual-device";

export const ReportStatusEnum: { [K in ReportStatus]: K } = {
  CREATED: "CREATED",
  GENERATED: "GENERATED",
  SKIPPED: "SKIPPED",
  RELEASED: "RELEASED",
};

@SortFields(["startAt"])
export class PalAppReportDoc extends OmitType(ReportBaseDoc, [
  "status",
  "userScope",
] as const) {
  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ReportStatusEnum)
  @ApiProperty({
    enum: ReportStatusEnum,
    enumName: "ReportStatus",
    description: "状态",
    required: false,
  })
  status?: ReportStatus;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppVirtualDevice)
  virtualDevice!: PalAppVirtualDevice;
}

export class PalAppReport extends IntersectionType(
  PalAppReportDoc,
  MongoEntity,
) {
  static transToInstance(report: Report) {
    if (!report) return null;
    const palAppReport = new PalAppReport();
    palAppReport.createAt = report.createAt;
    palAppReport.createBy = report.createBy;
    palAppReport.dailyDuration = report.dailyDuration;
    palAppReport.emotionStat = report.emotionStat;
    palAppReport.endAt = report.endAt;
    palAppReport.highlightWord = report.highlightWord;
    palAppReport.id = report.id;
    palAppReport.startAt = report.startAt;
    palAppReport.status = report.status;
    palAppReport.summary = report.summary;
    palAppReport.title = report.title;
    palAppReport.subtitle = report.subtitle;
    palAppReport.uid = report.uid;
    palAppReport.updateAt = report.updateAt;
    palAppReport.updateBy = report.updateBy;
    palAppReport.virtualDevice = PalAppVirtualDevice.transToInstance(
      report.virtualDevice,
    );
    palAppReport.weekOnWeekPercent = report.weekOnWeekPercent;
    palAppReport.wordsCount = report.wordsCount;
    palAppReport.chatMinutes = report.chatMinutes;
    return removeUndefinedProperties(palAppReport);
  }
}
