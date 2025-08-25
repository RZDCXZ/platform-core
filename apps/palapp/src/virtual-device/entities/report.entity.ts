import {
  DailyDurationDoc as PalDailyDurationDoc,
  Report,
  ReportStatus,
} from "@haivivi/pal-sdk-ts-fetch";
import { Prop } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsArray,
  IsDate,
  IsEnum,
  IsHexColor,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { PalAppVirtualDevice } from "src/virtual-device";

export const ReportStatusEnum: { [K in ReportStatus]: K } = {
  CREATED: "CREATED",
  GENERATED: "GENERATED",
  SKIPPED: "SKIPPED",
  RELEASED: "RELEASED",
};

/**
 * 内容schema
 */
class ContentDoc {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsHexColor()
  color: string;
}

/**
 * 每日时长
 */
class DailyDurationDoc {
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  date: Date;

  /**
   * 时长(分钟)
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Prop()
  minutes: number;

  static transToInstance(dailyDuration: PalDailyDurationDoc) {
    if (!dailyDuration) return null;
    const palAppDailyDuration = new DailyDurationDoc();
    palAppDailyDuration.date = dailyDuration.date;
    palAppDailyDuration.minutes = dailyDuration.minutes;

    return removeUndefinedProperties(palAppDailyDuration);
  }
}

/**
 * 情绪统计
 */
class EmotionStatDoc {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  percent: number;

  @IsNotEmpty()
  @IsHexColor()
  color: string;
}

/**
 * highlight word 词表
 */
class HighlightWordDoc {
  @IsNotEmpty()
  @IsString()
  word: string;

  @IsOptional()
  @IsString()
  unicodeIcon: string;

  @IsOptional()
  @IsString()
  iconUrl: string;

  @IsNotEmpty()
  @IsHexColor()
  color: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  percent: number;
}

@SortFields(["startAt"])
export class PalAppReportDoc {
  /**
   * 标题
   */
  @IsOptional()
  @IsString()
  title: string;

  /**
   * 副标题
   */
  @IsOptional()
  @IsString()
  @Prop()
  subtitle: string;

  /**
   * 开始时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt?: Date;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt?: Date;

  /**
   * 虚拟设备
   */
  @IsNotEmpty()
  @IsMongoId()
  @Type(() => PalAppVirtualDevice)
  virtualDevice: PalAppVirtualDevice;

  /**
   * 所属用户
   */
  @IsOptional()
  @IsString()
  uid?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(ReportStatusEnum)
  @ApiProperty({
    enum: ReportStatusEnum,
    enumName: "ReportStatus",
  })
  status?: ReportStatus;

  /**
   * 内容总结
   */
  @IsOptional()
  @IsArray()
  summary?: ContentDoc[];

  /**
   * 每日对话时长
   */
  @IsOptional()
  @IsArray()
  dailyDuration?: DailyDurationDoc[];

  /**
   * 对话时长同上周的环比数值, 百分制
   */
  @IsOptional()
  @IsNumber()
  weekOnWeekPercent?: number;

  /**
   * 情绪统计
   */
  @IsOptional()
  @IsArray()
  emotionStat?: EmotionStatDoc[];

  /**
   * highlight word 词表
   */
  @IsOptional()
  @IsArray()
  highlightWord?: HighlightWordDoc[];

  @IsOptional()
  @IsNumber()
  wordsCount?: number;

  @IsOptional()
  @IsNumber()
  chatMinutes?: number;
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
    palAppReport.dailyDuration = report.dailyDuration
      ? report.dailyDuration.map((item) =>
          DailyDurationDoc.transToInstance(item),
        )
      : undefined;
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
