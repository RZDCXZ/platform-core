import dayjs, { ManipulateType } from 'dayjs';

import { lodash } from '../lodash';

/** Duration defines duration in milliseconds, the default time unit in Javascript. */
export const enum Duration {
  MILLISECOND = 1,
  SECOND = 1000 * MILLISECOND,
  MINUTE = 60 * SECOND,
  HOUR = 60 * MINUTE,
}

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
  if (lodash.isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss');
}

/**
 * Format time
 * @param {Date} date
 */
export function ymd(date: string | Date | number) {
  if (lodash.isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return dayjs(date).format('YYYY-MM-DD');
}

/**
 * Format time
 * @param {Date} Date
 */

export function ym(date: string | Date | number) {
  if (lodash.isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return dayjs(date).format('YYYY-MM');
}

export function splitShortTimeSpan(timeSpan: string): [number, ManipulateType] {
  const match = timeSpan.match(
    /^(\d+)(d|D|M|y|h|m|s|ms|w|milliseconds?|seconds?|minutes?|hours?|days?|months?|years?|weeks?)$/,
  );
  if (!match || !match[1]) {
    throw new Error('invalid short timeSpan');
  }
  return [+match[1], match[2] as ManipulateType];
}

// 获取小时整点, 获取startTime，和 endTime 之间的小时整点数据
// 12:30 - 14:15, 取 [13:00]
// 12:00 - 13:59, 取 [12:00,13:00]
export const getFullHoursBetween = (startTime: Date, endTime: Date): Date[] => {
  const startOfHour = dayjs(startTime).startOf('hour');

  const result: Date[] = [];
  for (
    let start = startOfHour;
    start.isBefore(endTime);
    start = dayjs(start).add(1, 'hour')
  ) {
    const end = dayjs(start).endOf('hour');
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
