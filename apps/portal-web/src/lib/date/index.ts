import dayjs from "@repo/ts-utils/dayjs";

export const formatBatchDate = (year: number, weeks: number) => {
  const startDay = dayjs()
    .year(year)
    .startOf("year")
    .add((weeks - 1) * 7, "day");

  let endDay = dayjs(startDay).add(6, "day");

  const yearLastDay = dayjs(startDay).endOf("year");
  if (endDay.isAfter(yearLastDay)) {
    endDay = yearLastDay;
  }

  return [startDay.format("M.D"), endDay.format("M.D")];
};

// 转换日期：YYYYMM（第几周的概念：7天就是第一周，下一个7天是第二周，以此类推，并非根据自然周）
export function convertDateToBatch(date: Date): string {
  const year = date.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const dayOfYear =
    Math.floor(
      (date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24),
    ) + 1;
  const week = Math.ceil(dayOfYear / 7);
  return `${year}${week.toString().padStart(2, "0")}`;
}
