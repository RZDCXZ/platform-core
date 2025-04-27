import { getPastMonths } from "@repo/ts-utils/helpers";
import { Meta, StoryObj } from "@storybook/react";
import StackedColumnChart, {
  StackedColumnChartProps,
} from "./stacked-column-chart";

const meta: Meta<StackedColumnChartProps> = {
  title: "Charts/Column/StackedColumnChart",
  component: StackedColumnChart,
  parameters: {
    docs: {
      description: {
        component: "Stacked Column Chart",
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

type Story = StoryObj<StackedColumnChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#A25772", "#FB6D48", "#FDA403", "#8E7AB5"],
    theme: "dark",
    xAxisLabels: getPastMonths(8),
    xAxisTitle: "Monthly Cart Abandoned Count",
    seriesData: [
      {
        name: "Cart",
        data: [847, 723, 848, 573, 842, 973, 874, 942],
      },
      {
        name: "Checkout",
        data: [984, 697, 473, 784, 993, 824, 914, 973],
      },
      {
        name: "Shipping",
        data: [423, 673, 324, 473, 424, 347, 384, 442],
      },
      {
        name: "Payment",
        data: [384, 297, 362, 392, 427, 534, 377, 442],
      },
      {
        name: "Review",
        data: [642, 417, 304, 617, 439, 527, 689, 773],
      },
    ],
  },
  render: (args: StackedColumnChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <StackedColumnChart {...args} />
    </div>
  ),
};
