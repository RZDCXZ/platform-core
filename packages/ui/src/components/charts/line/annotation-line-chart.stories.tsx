import { Meta, StoryObj } from "@storybook/react";
import AnnotationLineChart, {
  AnnotationLineChartProps,
} from "./annotation-line-chart";

const meta: Meta<AnnotationLineChartProps> = {
  title: "Charts/Line/AnnotationLineChart",
  component: AnnotationLineChart,
  parameters: {
    docs: {
      description: {
        component: "Annotation Line Chart",
      },
    },
  },
  tags: ["autodocs"],
  argTypes: {
    className: {
      control: "text",
      description: "自定义类名，用于添加额外的样式",
    },
    annotations: {
      control: "object",
      description: "标注数据",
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

type Story = StoryObj<AnnotationLineChartProps & { className?: string }>;

export const Default: Story = {
  args: {
    className: "ui-w-[800px]",
    primaryColor: "#3e5eff",
    theme: "dark",
    xAxisLabels: [
      "Oct 21-31",
      "Nov 1-10",
      "Nov 11-20",
      "Nov 21-30",
      "Dec 1-10",
      "Dec 11-20",
      "Dec 21-31",
      "Jan 1-10",
    ],
    seriesData: [
      114.87, 105.88, 90.58, 135.43, 86.39, 212.99, 196.78, 143.76, 130.25,
    ],
    seriesName: "Sales",
    annotations: {
      yaxis: [
        {
          y: 202,
          strokeDashArray: 0,
          borderColor: "#FDA403",
          label: {
            style: { color: "#fff", background: "#FDA403" },
            text: "Target",
            borderWidth: 0,
          },
        },
      ],
      xaxis: [
        {
          x: "Nov 11-20",
          strokeDashArray: 0,
          borderColor: "#A25772",
          label: {
            style: { color: "#fff", background: "#A25772" },
            text: "Start Of Sale",
            borderWidth: 0,
          },
        },
        {
          x: "Dec 1-10",
          x2: "Dec 11-20",
          strokeDashArray: 0,
          borderColor: "#8E7AB5",
          label: {
            style: { color: "#fff", background: "#8E7AB5" },
            text: "Festive Season",
            borderWidth: 0,
          },
        },
      ],
      points: [
        {
          x: "Dec 21-31",
          y: 196.78,
          marker: {
            size: 6,
            fillColor: "#FF4560",
            strokeColor: "FF4560",
            radius: 3,
          },
          label: {
            borderColor: "#FF4560",
            offsetY: 36,
            style: { color: "#fff", background: "#FF4560" },
            borderWidth: 0,
            text: "Production Down",
          },
        },
      ],
    },
  },
  render: (args: AnnotationLineChartProps & { className?: string }) => {
    return (
      <div className="ui-flex ui-items-center ui-justify-center ui-w-full">
        <AnnotationLineChart {...args} />
      </div>
    );
  },
};
