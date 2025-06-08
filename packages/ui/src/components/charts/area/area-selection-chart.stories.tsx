import { Meta, StoryObj } from "@storybook/react";
import AreaSelectionChart, {
  AreaSelectionChartProps,
} from "./area-selection-chart";

const meta: Meta<AreaSelectionChartProps> = {
  title: "Charts/Area/AreaSelectionChart",
  component: AreaSelectionChart,
  parameters: {
    docs: {
      description: {
        component: "Area Selection Chart",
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

const generateRandomIntegerAround = (base: number, delta: number) => {
  const min = base - delta;
  const max = base + delta;
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const generateSetOfRandomNumber = () => {
  const records = [50];
  const maxVariation = 20;
  let currentIndex = 1;
  let generateValue = 0;
  while (currentIndex <= 155) {
    generateValue = generateRandomIntegerAround(
      records[currentIndex - 1],
      maxVariation,
    );
    while (generateValue < 50) {
      generateValue = generateRandomIntegerAround(
        records[currentIndex - 1],
        maxVariation,
      );
    }
    while (generateValue < 50) {
      generateValue = generateRandomIntegerAround(
        records[currentIndex - 1],
        maxVariation,
      );
    }
    records.push(generateValue);
    currentIndex++;
  }
  return records;
};

type Story = StoryObj<AreaSelectionChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
  },
  render: (args: AreaSelectionChartProps & { className?: string }) => {
    const seriesDataRecords = generateSetOfRandomNumber();

    return (
      <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
        <AreaSelectionChart {...args} seriesDataRecords={seriesDataRecords} />
      </div>
    );
  },
};
