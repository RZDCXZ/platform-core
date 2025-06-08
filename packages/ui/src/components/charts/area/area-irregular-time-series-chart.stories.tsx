import { addDays, minusMonths } from "@repo/ts-utils/helpers";
import { Meta, StoryObj } from "@storybook/react";
import { useMemo } from "react";
import AreaIrregularTimeSeriesChart, {
  AreaIrregularTimeSeriesChartProps,
} from "./area-irregular-time-series-chart";

const meta: Meta<AreaIrregularTimeSeriesChartProps> = {
  title: "Charts/Area/AreaIrregularTimeSeriesChart",
  component: AreaIrregularTimeSeriesChart,
  parameters: {
    docs: {
      description: {
        component: "Area Chart with Irregular Time Series",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    theme: {
      control: "select",
      options: ["light", "dark"],
      table: {
        type: {
          summary: "light | dark",
        },
      },
      description: "主题",
    },
  },
};

export default meta;

type Story = StoryObj<
  AreaIrregularTimeSeriesChartProps & { className?: string }
>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    theme: "dark",
    colors: ["#3e5eff", "#FFC700", "#FFAD84"],
  },
  render: (
    args: AreaIrregularTimeSeriesChartProps & { className?: string },
  ) => {
    const getPreviousMonthDates = () => {
      const prevMonthDate = new Date();
      prevMonthDate.setDate(1);
      return {
        startDate: minusMonths(1, prevMonthDate),
        endDate: new Date(new Date().setDate(0)),
      };
    };

    const generateDataSetBetweenDates = (
      startDate: Date,
      endDate: Date,
      records: number[],
    ): { x: number; y: number }[] => {
      let currentDate = new Date(startDate.getTime());
      let currentIndex = 0;
      const data = [];
      while (currentDate <= endDate) {
        data.push({
          x: currentDate.getTime(),
          y: records[currentIndex],
        });
        currentDate.setDate(currentDate.getDate() + 1);
        currentIndex++;
      }
      return data;
    };

    const generateRandomIntegerAround = (base: number, delta: number) => {
      const min = base - delta;
      const max = base + delta;
      return Math.floor(Math.random() * (max - min + 1)) + min;
    };

    const generateSetOfRandomNumber = (initialValue: number, delta: number) => {
      const records = [initialValue];
      let currentIndex = 1;
      while (currentIndex <= 31) {
        records.push(
          generateRandomIntegerAround(records[currentIndex - 1], delta),
        );
        currentIndex++;
      }
      return records;
    };

    const getDatePlusDays = (date: Date, days: number) => {
      return addDays(days, new Date(date));
    };

    const seriesData = useMemo(() => {
      return {
        product_a: generateSetOfRandomNumber(80, 4),
        product_b: generateSetOfRandomNumber(60, 3),
        product_c: generateSetOfRandomNumber(45, 3),
      };
    }, []);

    const { startDate, endDate } = getPreviousMonthDates();

    const series = [
      {
        name: "Product A",
        data: generateDataSetBetweenDates(
          startDate,
          endDate,
          seriesData.product_a,
        ),
      },
      {
        name: "Product B",
        data: generateDataSetBetweenDates(
          getDatePlusDays(startDate, 4),
          getDatePlusDays(startDate, 20),
          seriesData.product_b,
        ),
      },
      {
        name: "Product C",
        data: generateDataSetBetweenDates(
          getDatePlusDays(startDate, 14),
          getDatePlusDays(startDate, 28),
          seriesData.product_c,
        ),
      },
    ];

    return (
      <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
        <AreaIrregularTimeSeriesChart
          {...args}
          series={series}
          startDate={startDate}
          endDate={endDate}
        />
      </div>
    );
  },
};
