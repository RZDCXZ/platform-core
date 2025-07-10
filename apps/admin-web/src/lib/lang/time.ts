import { default as dayjs, default as moment } from 'dayjs';
import { isNil } from 'lodash';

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
export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Format time
 * @param {Date} date
 */
export function ymdhms(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return moment(date).format('YYYY-MM-DD HH:mm:ss');
}
/**
 * Format time
 * @param {Date} date
 */
export function ymdhm(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return moment(date).format('YYYY-MM-DD HH:mm');
}

/**
 * Format time
 * @param {Date} date
 */
export function ymd(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return moment(date).format('YYYY-MM-DD');
}

/**
 * Format time
 * @param {Date} Date
 */

export function ym(date: string | Date | number) {
  if (isNil(date)) return date;
  if (typeof date === 'string' && isNaN(Date.parse(date))) return date;
  return moment(date).format('YYYY-MM');
}

export const friendlyMonths = (days: number) => {
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);

  let result = '';
  if (years) result += `${years}年`;
  if (months) result += `${months}个月`;
  return result;
};

export const toFriendlyMonthsSpan = (start: string | Date | number, end: string | Date | number = new Date()) => {
  if (isNil(start) || isNil(end)) return '';
  const days = moment(end).diff(moment(start), 'days');
  return friendlyMonths(days);
};

export const toFriendly = (d: string | Date | number) => {
  if (d === '--') return '--';
  return dayjs(d).fromNow();
};

export const toMediaDuration = (totalSeconds: number): string => {
  if (totalSeconds < 0) {
    return `00:00`;
  }
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);

  const formattedMinutes = String(minutes).padStart(2, '0');
  const formattedSeconds = String(seconds).padStart(2, '0');

  return `${formattedMinutes}:${formattedSeconds}`;
};

type TimeUnit = 'day' | 'week' | 'month' | 'quarter' | 'year' | 'hour' | 'minute' | 'second' | 'millisecond';

export function toFriendlyTimeFormat(time: string, limit?: { unit: TimeUnit; length: number }) {
  const now = dayjs();
  if (limit) {
    const diff = now.diff(dayjs(time), limit.unit);
    if (Math.abs(diff) > limit.length) {
      return dayjs(time).format('YYYY-MM-DD HH:mm:ss');
    }
  }
  return dayjs(time).fromNow();
}

/**
 * 将毫秒数转为“X分X秒X毫秒”字符串
 * @param ms 毫秒数
 * @returns 例如 "2分3秒456毫秒"
 */
export function msToTimeString(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const milliseconds = ms % 1000;
  let result = '';
  if (minutes) result += `${minutes}分`;
  if (seconds) result += `${seconds}秒`;
  if (milliseconds || (!minutes && !seconds)) result += `${milliseconds}毫秒`;
  return result;
}

export function msToParts(ms?: number) {
  if (typeof ms !== 'number' || isNaN(ms)) return { min: '', sec: '', ms: '' };
  const min = Math.floor(ms / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const msPart = ms % 1000;
  return { min: String(min), sec: String(sec), ms: String(msPart) };
}
export function partsToMs(min?: string, sec?: string, ms?: string) {
  return parseInt(min || '0', 10) * 60000 + parseInt(sec || '0', 10) * 1000 + parseInt(ms || '0', 10);
}
