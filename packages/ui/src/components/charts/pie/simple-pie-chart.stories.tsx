import { Meta, StoryObj } from "@storybook/react";
import SimplePieChart, { SimplePieChartProps } from "./simple-pie-chart";

const meta: Meta<SimplePieChartProps> = {
  title: "Charts/Pie/SimplePieChart",
  component: SimplePieChart,
  parameters: {
    docs: {
      description: {
        component: "Simple Pie Chart",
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

type Story = StoryObj<SimplePieChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    theme: "dark",
    labels: [
      "Search",
      "Direct",
      "Referral",
      "Social",
      "Webinars",
      "Advertisement",
    ],
    colors: ["#3e5eff", "#FDA403", "#FB6D48", "#A25772", "#8E7AB5", "#FFA299"],
    seriesData: [428, 180, 88, 209, 91, 52],
    title: "Website Traffic",
  },
  render: (args: SimplePieChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <SimplePieChart {...args} />
    </div>
  ),
};
