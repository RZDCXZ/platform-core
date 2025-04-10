import { Meta, StoryObj } from "@storybook/react";
import MonochromePieChart, {
  MonochromePieChartProps,
} from "./monochrome-pie-chart";

const meta: Meta<MonochromePieChartProps> = {
  title: "Charts/Pie/MonochromePieChart",
  component: MonochromePieChart,
  parameters: {
    docs: {
      description: {
        component: "Monochrome Pie Chart",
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

type Story = StoryObj<MonochromePieChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    theme: "dark",
    labels: [
      "Content",
      "Social Media",
      "SEO",
      "Paid Display",
      "Affiliate",
      "Magazine",
      "Promotional Items",
    ],
    colors: [
      "#3e5eff",
      "#FDA403",
      "#FB6D48",
      "#A25772",
      "#8E7AB5",
      "#FFA299",
      "#E3C878",
    ],
    seriesData: [50, 30, 40, 20, 25, 15, 10],
    title: "Marketing Budget",
  },
  render: (args: MonochromePieChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <MonochromePieChart {...args} />
    </div>
  ),
};
