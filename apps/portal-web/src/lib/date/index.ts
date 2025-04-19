import dayjs from '@repo/ts-utils/dayjs';

export const formatBatchDate = (year: number, weeks: number) => {
  const startDay = dayjs()
    .year(year)
    .startOf('year')
    .add((weeks - 1) * 7, 'day');

  let endDay = dayjs(startDay).add(6, 'day');

  const yearLastDay = dayjs(startDay).endOf('year');
  if (endDay.isAfter(yearLastDay)) {
    endDay = yearLastDay;
  }

  return [startDay.format('M.D'), endDay.format('M.D')];
};
