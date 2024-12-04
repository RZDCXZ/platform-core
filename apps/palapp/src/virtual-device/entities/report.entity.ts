import {
  DailyDurationDoc as PalDailyDurationDoc,
  Report,
  ReportStatus,
} from '@haivivi-platform/pal-sdk-ts';
import { Prop } from '@nestjs/mongoose';
import { ApiProperty, IntersectionType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsHexColor,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { iosStringToDate } from 'src/lib/lang/time';
import { removeUndefinedProperties } from 'src/lib/lang/tsHelpers';
import { MongoEntity } from 'src/mongo';
import { PalAppVirtualDevice } from 'src/virtual-device';

export const ReportStatusEnum: { [K in ReportStatus]: K } = {
  DOING: 'DOING',
  DONE: 'DONE',
  ERROR: 'ERROR',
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

  @IsNotEmpty()
  @IsNumberString()
  score: string;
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
    palAppDailyDuration.date = iosStringToDate(dailyDuration.date);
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
 * hightlight word 词表
 */
class HightlightWordDoc {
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
  @IsNumberString()
  score: string;
}

export class PalAppReportDoc {
  /**
   * 标题
   */
  @IsNotEmpty()
  @IsString()
  title: string;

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
   * 设备SN
   */
  @IsOptional()
  @IsString()
  deviceSn?: string;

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
  @ApiProperty({ enum: ReportStatusEnum, enumName: 'ReportStatus' })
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
  @IsNumberString()
  weekDurationMetrics?: string;

  /**
   * 情绪统计
   */
  @IsOptional()
  @IsArray()
  emotionStat?: EmotionStatDoc[];

  /**
   * hightlight word 词表
   */
  @IsOptional()
  @IsArray()
  hightlightWord?: HightlightWordDoc[];
}

export class PalAppReport extends IntersectionType(
  PalAppReportDoc,
  MongoEntity,
) {
  static transToInstance(report: Report) {
    if (!report) return null;
    const palAppReport = new PalAppReport();
    palAppReport.createAt = iosStringToDate(report.createAt);
    palAppReport.createBy = report.createBy;
    palAppReport.dailyDuration = report.dailyDuration
      ? report.dailyDuration.map((item) =>
          DailyDurationDoc.transToInstance(item),
        )
      : undefined;
    palAppReport.deviceSn = report.deviceSn;
    palAppReport.emotionStat = report.emotionStat;
    palAppReport.endAt = iosStringToDate(report.endAt);
    palAppReport.hightlightWord = report.hightlightWord;
    palAppReport.id = report.id;
    palAppReport.startAt = iosStringToDate(report.startAt);
    palAppReport.status = report.status;
    palAppReport.summary = report.summary;
    palAppReport.title = report.title;
    palAppReport.uid = report.uid;
    palAppReport.updateAt = iosStringToDate(report.updateAt);
    palAppReport.updateBy = report.updateBy;
    palAppReport.virtualDevice = PalAppVirtualDevice.transToInstance(
      report.virtualDevice,
    );
    palAppReport.weekDurationMetrics = report.weekDurationMetrics;

    return removeUndefinedProperties(palAppReport);
  }
}
