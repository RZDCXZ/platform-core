import { Meta, StoryObj } from "@storybook/react";
import StepLineChart, { StepLineChartProps } from "./step-line-chart";

const meta: Meta<StepLineChartProps> = {
  title: "Charts/Line/StepLineChart",
  component: StepLineChart,
  parameters: {
    docs: {
      description: {
        component: "Step Line Chart",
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

type Story = StoryObj<StepLineChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
    xAxisLabels: [
      "Aug-1",
      "Aug-2",
      "Sep-1",
      "Sep-2",
      "Oct-1",
      "Oct-2",
      "Nov-1",
      "Nov-2",
      "Dec-1",
      "Dec-2",
    ],
    title: "Customer Support Ticket Volume",
    unit: "Tickets",
    seriesData: [
      {
        name: "Volume",
        data: [144, 154, 121, 112, 143, 233, 223, 166, 166, 158],
      },
    ],
  },
  render: (args: StepLineChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <StepLineChart {...args} />
    </div>
  ),
};
