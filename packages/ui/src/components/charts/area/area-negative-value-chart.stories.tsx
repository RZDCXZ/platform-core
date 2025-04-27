import { Meta, StoryObj } from "@storybook/react";
import AreaNegativeValueChart, {
  AreaNegativeValueChartProps,
} from "./area-negative-value-chart";

const meta: Meta<AreaNegativeValueChartProps> = {
  title: "Charts/Area/AreaNegativeValueChart",
  component: AreaNegativeValueChart,
  parameters: {
    docs: {
      description: {
        component: "Area Chart with Negative Values",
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

type Story = StoryObj<AreaNegativeValueChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FFC470", "#67C6E3", "#FFC700"],
    theme: "dark",
    negativeDataValues: {
      north: [319, 320, 324, 344, 345, 340, 329, 315, 325, 328],
      northeast: [227, 254, 223, 233, 262, 254, 249, 267, 302, 209],
      midwest: [147, 155, 123, 127, 157, 157, 133, 169, 199, 121],
      west: [168, 91, 48, 20, -1, -37, -88, -130, -90, -78],
    },
  },
  render: (args: AreaNegativeValueChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <AreaNegativeValueChart {...args} />
    </div>
  ),
};
