import { Meta, StoryObj } from "@storybook/react";
import GradientDonutChart, {
  GradientDonutChartProps,
} from "./gradient-donut-chart";

const meta: Meta<GradientDonutChartProps> = {
  title: "Charts/Pie/GradientDonutChart",
  component: GradientDonutChart,
  parameters: {
    docs: {
      description: {
        component: "Gradient Donut Chart",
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

type Story = StoryObj<GradientDonutChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: [
      "#3e5eff",
      "#FDA403",
      "#FB6D48",
      "#A25772",
      "#8E7AB5",
      "#FFA299",
      "#E3C878",
    ],
    labels: [
      "Content",
      "Social Media",
      "SEO",
      "Paid Display",
      "Affiliate",
      "Magazine",
      "Promotional Items",
    ],
    theme: "dark",
    seriesData: [50, 30, 40, 20, 25, 15, 10],
    title: "Marketing Budget",
  },
  render: (args: GradientDonutChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <GradientDonutChart {...args} />
    </div>
  ),
};
