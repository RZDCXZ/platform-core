import { Meta, StoryObj } from "@storybook/react";
import NegativeValueBarChart, {
  NegativeValueBarChartProps,
} from "./negative-value-bar-chart";

const meta: Meta<NegativeValueBarChartProps> = {
  title: "Charts/Bar/NegativeValueBarChart",
  component: NegativeValueBarChart,
  parameters: {
    docs: {
      description: {
        component: "Negative Value Bar Chart",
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

type Story = StoryObj<NegativeValueBarChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    colors: ["#3e5eff", "#FDA403"],
    theme: "dark",
    series: [
      {
        name: "Positive",
        data: [379, 293, 411, 387, 242, 434, 321, 357],
      },
      {
        name: "Negative",
        data: [151, 208, 90, 113, 268, 76, 189, 88].map((value) => -value),
      },
    ],
    xData: [
      "Smart Watches",
      "Wireless Headphones",
      "Earbuds",
      "Wired Earphones",
      "Speakers",
      "Soundbars",
      "Personalised Products",
      "Accessories",
    ],
    title: "Product Review Sentiment",
  },
  render: (args: NegativeValueBarChartProps & { className?: string }) => (
    <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
      <NegativeValueBarChart {...args} />
    </div>
  ),
};
