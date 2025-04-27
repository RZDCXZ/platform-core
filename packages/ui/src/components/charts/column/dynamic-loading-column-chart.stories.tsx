import { Meta, StoryObj } from "@storybook/react";
import DynamicLoadingColumnChart, {
  DynamicLoadingColumnChartProps,
} from "./dynamic-loading-column-chart";

const meta: Meta<DynamicLoadingColumnChartProps> = {
  title: "Charts/Column/DynamicLoadingColumnChart",
  component: DynamicLoadingColumnChart,
  parameters: {
    docs: {
      description: {
        component: "Dynamic Loading Column Chart",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    dynamicData: {
      control: "object",
      description: "点击后右侧显示的数据",
    },
    data: {
      control: "object",
      description: "横向bar数据",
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

type Story = StoryObj<DynamicLoadingColumnChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#A25772", "#FB6D48", "#FDA403", "#8E7AB5"],
    theme: "dark",
    yearLabels: [2025, 2024, 2023, 2022, 2021],
    dynamicData: [
      [987, 1155, 892, 1038],
      [812, 907, 835, 1018],
      [685, 793, 715, 878],
      [603, 689, 648, 821],
      [529, 658, 574, 703],
    ],
    dynamicXAxisLabels: ["Q1", "Q2", "Q3", "Q4"],
    dynamicXAxisName: "Quarterly Production",
    xAxisName: "Yearly Production",
    data: [4072, 3572, 3071, 2761, 2464],
  },
  render: (args: DynamicLoadingColumnChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <DynamicLoadingColumnChart {...args} />
    </div>
  ),
};
