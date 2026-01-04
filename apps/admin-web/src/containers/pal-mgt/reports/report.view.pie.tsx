import { EmotionStatDoc } from "@haivivi/pal-sdk-ts";
import EChartsReact from "echarts-for-react";

interface PieProps {
  data: EmotionStatDoc[];
  name: string;
}

const ReportPieChart = (props: PieProps) => {
  const { data, name } = props;
  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b} : {c} ({d}%)",
    },
    series: [
      {
        name,
        type: "pie",
        roseType: "radius",
        selectedMode: "single",
        radius: [0, "75%"],
        data: data.map((item) => ({
          value: item.percent,
          name: item.title,
          itemStyle: { color: item.color },
        })),
        label: {
          formatter: "{b}\n{d}%",
          fontSize: 14,
        },
        labelLine: {
          show: false,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: "rgba(0, 0, 0, 0.5)",
          },
        },
      },
    ],
  };
  return <EChartsReact option={option} style={{ width: "520px", height: "300px" }} />;
};

export default ReportPieChart;
