import type { Meta, StoryObj } from "@storybook/react";
import GroupedBarChart, { GroupedBarChartProps } from "./grouped-bar-chart";

const meta: Meta<GroupedBarChartProps> = {
  title: "Charts/Bar/GroupedBarChart",
  component: GroupedBarChart,
  parameters: {
    docs: {
      description: {
        component: "Grouped Bar Chart",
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
type Story = StoryObj<GroupedBarChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FDA403", "#FB6D48", "#8E7AB5"],
    theme: "dark",
    series: [
      {
        name: "Labor",
        data: [122, 215, 180, 210],
      },
      {
        name: "Material",
        data: [158, 169, 143, 133],
      },
      {
        name: "Marketing",
        data: [146, 98, 123, 111],
      },
      {
        name: "Travel",
        data: [59, 42, 71, 28],
      },
    ],
  },
  render: (args: { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <GroupedBarChart {...args} />
    </div>
  ),
};
