import ReactECharts from "echarts-for-react";

import { ymd } from "src/lib/lang/time";

interface Duration {
  date: string;
  minutes: number;
}
interface ChartProps {
  data: Duration[];
}

const ReportViewChart = (props: ChartProps) => {
  const { data } = props;
  const option = {
    grid: {
      top: 24,
    },
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow",
      },
    },
    xAxis: {
      type: "category",
      data: data.map((item) => ymd(item.date).slice(5, 10).replace("-", ".")),
      boundaryGap: ["50%", "50%"],
    },
    yAxis: {
      type: "value",
    },
    series: [
      {
        type: "bar",
        data: data.map((item) => item.minutes),
        barWidth: "30%",
        itemStyle: {
          borderRadius: [30, 30, 0, 0],
          color: "rgb(116,191,254)",
        },
      },
    ],
  };
  return <ReactECharts option={option} style={{ width: "520px", height: "300px" }} />;
};

export default ReportViewChart;
