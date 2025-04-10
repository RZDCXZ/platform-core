import { Meta, StoryObj } from "@storybook/react";
import RangeColumnChart, { RangeColumnChartProps } from "./range-column-chart";

const meta: Meta<RangeColumnChartProps> = {
  title: "Charts/Column/RangeColumnChart",
  component: RangeColumnChart,
  parameters: {
    docs: {
      description: {
        component: "Range Column Chart",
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

type Story = StoryObj<RangeColumnChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FDA403"],
    theme: "dark",
    xAxisLabel: ["Aug", "Sep", "Oct", "Nov", "Dec"],
    yAxisUsers: [
      [3, 5],
      [2, 6],
      [4, 6],
      [3, 7],
      [2, 7],
    ],
    yAxisPremiumSubscriber: [
      [2, 3],
      [2, 4],
      [2, 4],
      [1, 5],
      [1, 3],
    ],
  },
  render: (args: RangeColumnChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <RangeColumnChart {...args} />
    </div>
  ),
};
