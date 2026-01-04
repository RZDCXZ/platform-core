import { InfoCircleOutlined } from "@ant-design/icons";
import ReactECharts from "echarts-for-react";
import styled from "styled-components";

const option = {
  grid: {
    left: -16,
    right: -16,
    top: 0,
    bottom: 0,
  },
  xAxis: {
    show: false,
    type: "category",
    data: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"],
  },
  yAxis: {
    show: false,
    type: "value",
    boundaryGap: ["0", "1"],
  },
  series: [
    {
      type: "line",
      smooth: true,
      smoothMonotone: "x",
      lineStyle: {
        width: 0,
      },
      showSymbol: false,
      areaStyle: {
        opacity: 0.8,
        color: "#9254de",
      },
      emphasis: {
        focus: "series",
      },
      data: [30, 232, 101, 264, 90, 340, 250, 300, 100, 260, 130, 60],
    },
  ],
};

const UsageToysCard = () => {
  return (
    <TotalToys>
      <div className="title">
        <span>使用量</span>
        <InfoCircleOutlined />
      </div>
      <div className="result">8,846</div>
      <div className="trends">
        <ReactECharts option={option} style={{ width: "100%", height: "100%" }} />
      </div>
      <div className="border"></div>
      <div className="bottom">日访问量&nbsp;&nbsp;&nbsp;&nbsp;12,423</div>
    </TotalToys>
  );
};

const TotalToys = styled.div`
  display: flex;
  flex-direction: column;
  height: 180px;
  padding: 20px;
  background-color: #fff;
  border: 1px #eee solid;

  .title {
    display: flex;
    justify-content: space-between;
    font-size: 14px;
    color: #aaa;
  }

  .result {
    font-size: 24px;
    margin-top: 10px;
  }

  .trends {
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 10px 0;
    height: 50px;
    color: #aaa;
    font-size: 12px;
  }

  .border {
    border-bottom: 1px #ddd solid;
  }

  .bottom {
    font-size: 14px;
    margin-top: 10px;
    color: #595959;
  }
`;

export default UsageToysCard;
