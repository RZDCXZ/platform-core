import { Col, Row, Table } from "antd";
import ReactECharts from "echarts-for-react";
import styled from "styled-components";

import { fakedata } from "./fakedata";
import columns from "./hot-topics.columns";

const option1 = {
  title: {
    text: "参与用户数",
    subtext: "8,846",
    textStyle: {
      color: "#aaa",
      fontWeight: "normal",
      fontSize: "16px",
    },
    subtextStyle: {
      fontSize: "24px",
      color: "#333",
    },
    left: 10,
  },
  grid: {
    left: -24,
    right: -24,
    top: 0,
    bottom: 0,
  },
  xAxis: {
    show: false,
    type: "category",
    data: ["1", "2", "3", "4", "5"],
  },
  yAxis: {
    show: false,
    type: "value",
    boundaryGap: ["0", "2"],
  },
  graphic: [
    {
      type: "text",
      left: "center",
      top: 35,
      style: {
        text: "17.1%",
        textAlign: "center",
        fill: "#aaa",
        fontSize: "16px",
      },
    },
  ],
  series: [
    {
      type: "line",
      smooth: true,
      lineStyle: {
        width: 2,
        color: "#4096ff",
      },
      showSymbol: false,
      areaStyle: {
        opacity: 0.8,
        color: "#bae0ff",
      },
      emphasis: {
        focus: "series",
      },
      data: [30, 232, 101, 264, 120],
    },
  ],
};

const option2 = {
  title: {
    text: "人均参与话题",
    subtext: "2.7",
    textStyle: {
      color: "#aaa",
      fontWeight: "normal",
      fontSize: "16px",
    },
    subtextStyle: {
      fontSize: "24px",
      color: "#333",
    },
    left: 10,
  },
  grid: {
    left: -24,
    right: -24,
    top: 0,
    bottom: 0,
  },
  xAxis: {
    show: false,
    type: "category",
    data: ["1", "2", "3", "4", "5"],
  },
  yAxis: {
    show: false,
    type: "value",
    boundaryGap: ["0", "2"],
  },
  graphic: [
    {
      type: "text",
      left: "center",
      top: 35,
      style: {
        text: "26.2",
        textAlign: "center",
        fill: "#aaa",
        fontSize: "16px",
      },
    },
  ],
  series: [
    {
      type: "line",
      smooth: true,
      smoothMonotone: "x",
      lineStyle: {
        width: 2,
        color: "#87e8de",
      },
      showSymbol: false,
      areaStyle: {
        opacity: 0.8,
        color: "#e6fffb",
      },
      emphasis: {
        focus: "series",
      },
      data: [30, 232, 101, 264, 120],
    },
  ],
};

const customRow = (record, index) => {
  return "custom-row";
};

export const HotTopicsCard = () => {
  return (
    <Container>
      <div className="title">热门话题</div>
      <div className="border"></div>
      <div className="chart-table-box">
        <Row justify="space-between" gutter={24}>
          <Col span={12}>
            <ReactECharts option={option1} style={{ width: "100%", height: "120px" }} />
          </Col>
          <Col span={12}>
            <ReactECharts option={option2} style={{ width: "100%", height: "120px" }} />
          </Col>
        </Row>
        <div className="table">
          <Table
            columns={columns}
            dataSource={fakedata}
            scroll={{ y: 150 }}
            className="custom-table"
            rowClassName={customRow}
            pagination={{ showSizeChanger: false }}
          />
        </div>
      </div>
    </Container>
  );
};

const Container = styled.div`
  background-color: white;
  height: 100%;
  border-top-left-radius: 5px;
  border-top-right-radius: 5px;

  .title {
    padding-top: 16px;
    padding-bottom: 16px;
    padding-left: 24px;
    font-size: 16px;
    font-weight: 600;
  }

  .border {
    border-bottom: 1px #eee solid;
  }

  .chart-table-box {
    margin: 15px;
    display: flex;
    flex-direction: column;

    .table {
      margin-top: 15px;
      width: 100%;
      padding: 0 8px;

      .custom-table thead th {
        height: 0px;
      }

      .custom-row {
        line-height: 5px;
      }
    }
  }
`;
