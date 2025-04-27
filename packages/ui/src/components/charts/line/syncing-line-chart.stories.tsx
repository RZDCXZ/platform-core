import { Meta, StoryObj } from "@storybook/react";
import SyncingLineChart, { SyncingLineChartProps } from "./syncing-line-chart";

const meta: Meta<SyncingLineChartProps> = {
  title: "Charts/Line/SyncingLineChart",
  component: SyncingLineChart,
  parameters: {
    docs: {
      description: {
        component: "Syncing Line Chart",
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

type Story = StoryObj<SyncingLineChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
    totalOrders: [
      112, 108, 137, 172, 184, 190, 198, 192, 145, 130, 121, 145, 134, 128, 80,
    ],
    averageOrderValue: [
      101.13, 112.24, 156.29, 167.57, 99.01, 96.48, 91.5, 98.74, 101.28, 150.04,
      160.25, 172.14, 143.24, 140.72, 99.85,
    ],
    xAxisValues: [
      1736819160192, 1736732760192, 1736646360192, 1736559960192, 1736473560192,
      1736387160192, 1736300760192, 1736214360192, 1736127960192, 1736041560192,
      1735955160192, 1735868760192, 1735782360192, 1735695960192, 1735609560192,
    ],
    xAxisMax: 1736819243005,
    unit: "K",
  },
  render: (args: SyncingLineChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <SyncingLineChart {...args} />
    </div>
  ),
};
