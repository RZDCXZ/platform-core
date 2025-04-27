import { Meta, StoryObj } from "@storybook/react";
import LabelLineChart, { LabelLineChartProps } from "./label-line-chart";

const meta: Meta<LabelLineChartProps> = {
  title: "Charts/Line/LabelLineChart",
  component: LabelLineChart,
  parameters: {
    docs: {
      description: {
        component: "Label Line Chart",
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

type Story = StoryObj<LabelLineChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#A25772", "#FB6D48", "#FDA403"],
    theme: "dark",
    xAxisLabels: ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    title: "Monthly Revenue by Platform",
    seriseData: [
      {
        name: "eBay",
        data: [12105, 11562, 10697, 12126, 12817, 12070, 12403, 12758],
      },
      {
        name: "Walmart",
        data: [8866, 9566, 8821, 8799, 9272, 9109, 9272, 8601],
      },
      {
        name: "Amazon",
        data: [7680, 7685, 7293, 6952, 6568, 7572, 6538, 6498],
      },
      {
        name: "Best Buy",
        data: [4537, 5892, 4271, 4923, 5186, 4419, 5548, 4720],
      },
    ],
  },
  render: (args: LabelLineChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <LabelLineChart {...args} />
    </div>
  ),
};
