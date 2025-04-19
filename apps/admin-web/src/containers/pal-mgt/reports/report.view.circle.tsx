import { HighlightWordDoc } from '@haivivi/pal-sdk-ts';
import BubbleChart from '@testboxlab/react-bubble-chart-d3';

interface PieProps {
  data: HighlightWordDoc[];
}

const ReportCircleChart = (props: PieProps) => {
  const { data } = props;
  return (
    <div className="report-bubble-chart">
      <BubbleChart
        width={520}
        height={400}
        padding={20}
        data={data.map((item) => ({
          label: item.word,
          color: item.color,
          unicodeIcon: item.unicodeIcon,
          iconUrl: item.iconUrl,
          value: item.percent,
        }))}
        showLegend={false}
        graph={{
          zoom: 0.5,
          offsetX: 2,
          offsety: 2,
        }}
        charsBeforeSplit={12}
        overflow={true}
      />
    </div>
  );
};

export default ReportCircleChart;
