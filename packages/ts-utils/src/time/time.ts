import dayjs, { Dayjs, extend, ManipulateType } from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { isNil } from "lodash";
extend(relativeTime);

/** Duration defines duration in milliseconds, the default time unit in Javascript. */
export const enum Duration {
  MILLISECOND = 1,
  SECOND = 1000 * MILLISECOND,
  MINUTE = 60 * SECOND,
  HOUR = 60 * MINUTE,
}

type DateLike = string | Date | number;

/**
 * A delay promise
 * @param {Number} ms delay miliseconds
 */
export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Format time
 * @param {Date} date
 */
export function ymdhms(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === "string" && isNaN(Date.parse(date))) return date;
  return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
}

/**
 * Format time
 * @param {Date} date
 */
export function ymd(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === "string" && isNaN(Date.parse(date))) return date;
  return dayjs(date).format("YYYY-MM-DD");
}

/**
 * Format time
 * @param {Date} Date
 */

export function ym(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === "string" && isNaN(Date.parse(date))) return date;
  return dayjs(date).format("YYYY-MM");
}

export function splitShortTimeSpan(timeSpan: string): [number, ManipulateType] {
  const match = timeSpan.match(
    /^(\d+)(d|D|M|y|h|m|s|ms|w|milliseconds?|seconds?|minutes?|hours?|days?|months?|years?|weeks?)$/,
  );
  if (!match || !match[1]) {
    throw new Error("invalid short timeSpan");
  }
  return [+match[1], match[2] as ManipulateType];
}

// 获取小时整点, 获取startTime，和 endTime 之间的小时整点数据
// 12:30 - 14:15, 取 [13:00]
// 12:00 - 13:59, 取 [12:00,13:00]
export const getFullHoursBetween = (startTime: Date, endTime: Date): Date[] => {
  const startOfHour = dayjs(startTime).startOf("hour");

  const result: Date[] = [];
  for (
    let start = startOfHour;
    start.isBefore(endTime);
    start = dayjs(start).add(1, "hour")
  ) {
    const end = dayjs(start).endOf("hour");
    if (
      (start.isAfter(startTime) || start.isSame(startTime)) &&
      (end.isBefore(endTime) || end.isSame(endTime))
    ) {
      result.push(start.toDate());
    }
  }

  return result;
};

export function addShortTimeSpan(timeSpan: string, date?: Date): Date {
  const [span, unit] = splitShortTimeSpan(timeSpan);
  return dayjs(date).add(span, unit).toDate();
}

export const DateFormat = {
  DATETIME: "YYYY-MM-DD HH:mm:ss",
  DATE: "YYYY-MM-DD",
  MONTH: "YYYY-MM",
} as const;

/**
 * Validates if a value can be parsed as a valid date
 * Returns either the dayjs object or null for invalid dates
 */
function validateDate(date: DateLike): Dayjs | null {
  if (isNil(date)) return null;
  if (typeof date === "string" && isNaN(Date.parse(date))) return null;
  return dayjs(date);
}

type TimeUnit =
  | "day"
  | "week"
  | "month"
  | "quarter"
  | "year"
  | "hour"
  | "minute"
  | "second"
  | "millisecond";

// 将时间转换为友好格式 例如：1分钟前、1小时前、1天前、1周前、1个月前、1年前
export function toFriendlyTimeFormat(
  time: DateLike,
  limit?: { unit: TimeUnit; length: number },
): string {
  const validated = validateDate(time);
  if (!validated) return String(time);

  const now = dayjs();
  if (limit) {
    const diff = now.diff(validated, limit.unit);
    if (Math.abs(diff) > limit.length) {
      return validated.format(DateFormat.DATETIME);
    }
  }
  return validated.fromNow();
}

// 将时间转换为指定格式
export function formatTime(time: DateLike, format: string): string {
  const validated = validateDate(time);
  if (!validated) return String(time);
  return validated.format(format);
}

/**
 * 将毫秒数转为"X分X秒X毫秒"字符串
 * @param ms 毫秒数
 * @returns 例如 "2分3秒456毫秒"
 */
export function msToTimeString(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  let result = "";
  if (minutes) result += `${minutes}分`;
  if (seconds) result += `${seconds}秒`;
  if (milliseconds || (!minutes && !seconds)) result += `${milliseconds}毫秒`;
  return result;
}

export function msToParts(ms?: number) {
  if (typeof ms !== "number" || isNaN(ms))
    return {
      min: "",
      sec: "",
      ms: "",
    };
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const msPart = ms % 1000;
  return {
    min: String(min),
    sec: String(sec),
    ms: String(msPart),
  };
}
export function partsToMs(min?: string, sec?: string, ms?: string) {
  return (
    parseInt(min || "0", 10) * 60000 +
    parseInt(sec || "0", 10) * 1000 +
    parseInt(ms || "0", 10)
  );
}

/**
 * 将 HH:mm 格式的时间字符串转换为分钟数
 * @param timeStr HH:mm 格式的时间字符串
 * @returns 分钟数
 */
export function timeStringToMinutes(timeStr: string): number {
  const parts = timeStr.split(":");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return 0;
  const hours = parseInt(parts[0], 10);
  const minutes = parseInt(parts[1], 10);
  if (isNaN(hours) || isNaN(minutes)) return 0;
  return hours * 60 + minutes;
}

/**
 * 根据开始和结束时间，计算中间的每天日期数组
 * @param start 开始时间
 * @param end 结束时间
 * @returns 日期数组
 */
export function getDatesBetween(start: Date, end: Date): Date[] {
  const dates: Date[] = [];
  let current = dayjs(start).startOf("day");
  const last = dayjs(end).startOf("day");
  while (current.isBefore(last) || current.isSame(last)) {
    dates.push(current.toDate());
    current = current.add(1, "day");
  }
  return dates;
}

/**
 * 将毫秒数转为"X小时Y分Z秒"格式字符串
 * @param ms 毫秒数
 * @returns 例如 "3小时26分12秒"，0毫秒返回 "0秒"
 */
export function msToHMS(ms?: number): string {
  if (typeof ms !== "number" || isNaN(ms) || ms <= 0) return "0秒";

  const hours = Math.floor(ms / 3600000);
  const minutes = Math.floor((ms % 3600000) / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);

  let result = "";
  if (hours > 0) result += `${hours}小时`;
  if (minutes > 0) result += `${minutes}分`;
  if (seconds > 0 || result === "") result += `${seconds}秒`;

  return result;
}
