import { Meta, StoryObj } from "@storybook/react";
import DonutPatternChart, {
  DonutPatternChartProps,
} from "./donut-pattern-chart";

const meta: Meta<DonutPatternChartProps> = {
  title: "Charts/Pie/DonutPatternChart",
  component: DonutPatternChart,
  parameters: {
    docs: {
      description: {
        component: "Donut Pattern Chart",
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

type Story = StoryObj<DonutPatternChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    labels: ["Smartwatch", "Smartphone", "Tablet", "Headphone", "Laptop"],
    colors: ["#3e5eff", "#FB6D48", "#FDA403", "#A25772", "#8E7AB5"],
    dateSet: [2512, 1003, 2009, 4322, 521],
    theme: "dark",
    title: "Inventory",
  },
  render: (args: DonutPatternChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <DonutPatternChart {...args} />
    </div>
  ),
};
