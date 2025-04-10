import { getPastMonths } from "@repo/ts-utils/helpers";
import { Meta, StoryObj } from "@storybook/react";
import AreaSplineChart, { AreaSplineChartProps } from "./area-spline-chart";

const meta: Meta<AreaSplineChartProps> = {
  title: "Charts/Area/AreaSplineChart",
  component: AreaSplineChart,
  parameters: {
    docs: {
      description: {
        component: "Area Spline Chart",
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

type Story = StoryObj<AreaSplineChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FDA403"],
    theme: "dark",
    xData: getPastMonths(7),
    series: [
      {
        name: "Basic Plan",
        data: [31, 40, 28, 51, 42, 72, 60],
      },
      {
        name: "Premium Plan",
        data: [11, 32, 45, 32, 34, 52, 41],
      },
    ],
  },
  render: (args: AreaSplineChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <AreaSplineChart {...args} />
    </div>
  ),
};
