import { Meta, StoryObj } from "@storybook/react";
import StackedBarChart, { StackedBarChartProps } from "./stacked-bar-chart";

const meta: Meta<StackedBarChartProps> = {
  title: "Charts/Bar/StackedBarChart",
  component: StackedBarChart,
  parameters: {
    docs: {
      description: {
        component: "Stacked Bar Chart",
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

type Story = StoryObj<StackedBarChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FB6D48", "#A25772", "#FDA403", "#8E7AB5"],
    theme: "dark",
    xData: [
      "Alabama",
      "Florida",
      "Georgia",
      "Nevada",
      "Texas",
      "South Carolina",
    ],
    title: "Regional Ratio Of Sale",
    series: [
      {
        name: "Clothing",
        data: [12, 34, 20, 27, 22, 14],
      },
      {
        name: "Electronics",
        data: [24, 20, 12, 18, 23, 8],
      },
      {
        name: "Homeware",
        data: [10, 18, 9, 10, 21, 29],
      },
      {
        name: "Cosmetics",
        data: [28, 18, 39, 40, 25, 30],
      },
      {
        name: "Toys",
        data: [26, 10, 20, 5, 9, 19],
      },
    ],
  },
  render: (args: StackedBarChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <StackedBarChart {...args} />
    </div>
  ),
};
