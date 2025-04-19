import dayjs from "../dayjs";

type KnownFormats = "DD MM" | "DD MM YYYY" | "DD MMM" | "MMM YYYY";

interface IdateProps {
  onlyDate?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- allow this line
  format?: KnownFormats | string;
}

const defaultProps: IdateProps = { onlyDate: true };

export const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const formatted = (
  date: Date,
  props: IdateProps = defaultProps,
): string => {
  let format = "";
  if (props.format) {
    format = props.format;
  } else if (props.onlyDate) format += "DD MMM YYYY";

  return dayjs(date).format(format);
};

export const minusMinutes = (minutes = 1, date: Date = new Date()): Date => {
  return addMinutes(-minutes, date);
};

export const addMinutes = (minutes = 1, date: Date = new Date()): Date => {
  const d = date;
  d.setMinutes(date.getMinutes() + minutes);
  return d;
};
export const minusDays = (days = 1, date: Date = new Date()): Date => {
  return addDays(-days, date);
};

export const addDays = (days = 1, date: Date = new Date()): Date => {
  const d = date;
  d.setDate(date.getDate() + days);
  return d;
};
export const minusMonths = (month = 1, date: Date = new Date()): Date => {
  return addMonths(-month, date);
};

export const addMonths = (month = 1, date: Date = new Date()): Date => {
  const d = date;
  d.setMonth(date.getMonth() + month);
  return d;
};

export const minusYears = (year = 1, date: Date = new Date()): Date => {
  return addYears(-year, date);
};

export const addYears = (year = 1, date: Date = new Date()): Date => {
  const d = date;
  d.setFullYear(date.getFullYear() + year);
  return d;
};

export const getPastMonths = (count: number): string[] => {
  const currentMonthIndex = new Date().getMonth();
  const pastMonths: string[] = [];

  for (let i = 1; i <= count; i++) {
    const index = (currentMonthIndex - i + 12) % 12;
    const monthName = monthNames[index];
    if (monthName) {
      pastMonths.unshift(monthName);
    }
  }

  return pastMonths;
};

export const getPastDateTimes = (count: number, date?: Date): number[] => {
  const startDate = date ? new Date(date) : new Date();
  const pastDateTimes: number[] = [];
  while (pastDateTimes.length < count) {
    pastDateTimes.push(new Date(minusDays(1, startDate)).getTime());
  }
  return pastDateTimes;
};
