import { Meta, StoryObj } from "@storybook/react";
import DumbbellColumnChart, {
  DumbbellColumnChartProps,
} from "./dumbbell-column-chart";

const meta: Meta<DumbbellColumnChartProps> = {
  title: "Charts/Column/DumbbellColumnChart",
  component: DumbbellColumnChart,
  parameters: {
    docs: {
      description: {
        component: "Dumbbell Column Chart",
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

type Story = StoryObj<DumbbellColumnChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
    seriesData: [
      {
        x: "California",
        y: [2, 4],
      },
      {
        x: "Nevada",
        y: [2, 5],
      },
      {
        x: "New York",
        y: [1, 2],
      },
      {
        x: "Arizona",
        y: [1, 4],
      },
      {
        x: "Vermont",
        y: [2, 9],
      },
      {
        x: "Texas",
        y: [3, 6],
      },
      {
        x: "Ohio",
        y: [4, 7],
      },
      {
        x: "Tennessee",
        y: [2, 8],
      },
    ],
    labels: ["Min Delivery Days", "Max Delivery Days"],
  },
  render: (args: DumbbellColumnChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <DumbbellColumnChart {...args} />
    </div>
  ),
};
