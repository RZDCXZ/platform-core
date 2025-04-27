import { Meta, StoryObj } from "@storybook/react";
import BarWithMarkerChart, {
  BarWithMarkerChartProps,
} from "./bar-with-marker-chart";

const meta: Meta<BarWithMarkerChartProps> = {
  title: "Charts/Bar/BarWithMarkerChart",
  component: BarWithMarkerChart,
  parameters: {
    docs: {
      description: {
        component: "Bar Chart with Marker",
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

type Story = StoryObj<BarWithMarkerChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
    dataSet: [
      {
        y: 488,
        goals: {
          name: "Predicted Sales",
          value: 680,
          strokeDashArray: 2,
        },
      },
      {
        y: 680,
        goals: {
          name: "Predicted Sales",
          value: 710,
          strokeDashArray: 2,
        },
      },
      {
        y: 722,
        goals: {
          name: "Predicted Sales",
          value: 680,
        },
      },
      {
        y: 539,
        goals: {
          name: "Predicted Sales",
          value: 594,
          strokeDashArray: 2,
        },
      },
      {
        y: 461,
        goals: {
          name: "Predicted Sales",
          value: 397,
        },
      },
      {
        y: 322,
        goals: {
          name: "Predicted Sales",
          value: 300,
        },
      },
    ],
  },
  render: (args: BarWithMarkerChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <BarWithMarkerChart {...args} />
    </div>
  ),
};
