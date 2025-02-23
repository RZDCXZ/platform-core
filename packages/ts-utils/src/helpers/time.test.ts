import dayjs from '../dayjs';

import { getFullHoursBetween } from './time';

describe('getStartOfHour', () => {
  it('should get startOfHours', () => {
    const startTime = dayjs('2024-01-01 12:15:00');
    const endTime = dayjs('2024-01-01 14:30:00');

    const ret = getFullHoursBetween(startTime.toDate(), endTime.toDate());

    expect(ret.length).toBe(1);
    // 13:00
    expect(ret[0]?.getHours()).toBe(13);
  });

  it('should not get startOfHours', () => {
    const startTime = dayjs('2024-01-01 15:15:00');
    const endTime = dayjs('2024-01-01 14:30:00');
    const ret = getFullHoursBetween(startTime.toDate(), endTime.toDate());
    expect(ret.length).toBe(0);
  });

  it('should get startOfHours', () => {
    const startTime = dayjs('2024-01-01 12:00:00');
    const endTime = dayjs('2024-01-01 14:00:00');

    const ret = getFullHoursBetween(startTime.toDate(), endTime.toDate());

    expect(ret.length).toBe(2);
    // 12:00
    expect(ret[0]?.getHours()).toBe(12);
    // 13:00
    expect(ret[1]?.getHours()).toBe(13);
  });

  it('should get startOfHours', () => {
    const startTime = dayjs('2024-01-01 12:00:00');
    const endTime = dayjs('2024-01-01 13:59:00').endOf('hour');

    const ret = getFullHoursBetween(startTime.toDate(), endTime.toDate());

    expect(ret.length).toBe(2);
    // 12:00
    expect(ret[0]?.getHours()).toBe(12);
    // 13:00
    expect(ret[1]?.getHours()).toBe(13);
  });
});
