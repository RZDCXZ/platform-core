import { Card, Flex, Space, Spin } from "antd";
import ReactECharts from "echarts-for-react";

import { AdTable } from "src/components/antd/ad-table";
import { useCharRank } from "src/features/daily-dashboard";
import { DeviceSeriesNoSelect } from "src/features/daily-dashboard/form";
import { useSlice } from "src/lib/react-slice";

import { charRankColumns } from "./char-rank.columns";
import TitleContainer, { EchartsContainer } from "./title-container";

const Title = ({ handleSeriesChange }) => {
  return (
    <TitleContainer>
      <p>角色热度排名</p>
      <Flex>
        <Space size={16} align="center" style={{ padding: "10px 0" }}>
          <span style={{ fontWeight: "normal", fontSize: "14px" }}>系列:</span>
          <DeviceSeriesNoSelect style={{ width: "180px" }} onChange={handleSeriesChange} />
        </Space>
      </Flex>
    </TitleContainer>
  );
};

export const customColors = [
  "#1E90FF",
  "#FF69B4",
  "#FFFF00",
  "#ADFF2F",
  "#40E0D0",
  "#9370DB",
  "#FFA07A",
  "#20B2AA",
  "#FF6347",
  "#32CD32",
  "#48D1CC",
  "#87CEFA",
  "#DA70D6",
  "#4682B4",
  "#4542B4",
];
const buildEChartsOption = (data, total: number) => ({
  color: customColors,
  tooltip: {
    trigger: "item",
    formatter: function (params) {
      const ratio = params.data.ratio;
      const symbolStyle = `background-color: ${params.color}; width: 10px; height: 10px; border-radius: 50%;`;
      return `
        <div style="display: flex; column-gap: 10px; align-items: center;">
          <div style="display: flex; column-gap: 10px; align-items: center;">
            <div style="${symbolStyle}"></div>
            <strong>${params.name}</strong>
          </div>
          <span>${ratio}%</span>
          <span>${params.value}</span>
        </div>
      `;
    },
  },
  legend: {
    show: false,
    orient: "vertical",
    left: "32%",
    top: "center",
    icon: "circle",
    height: 200,
    itemWidth: 20,
    itemHeight: 13,
    itemGap: 25,
    formatter: (name) => {
      const target = data?.find((item) => item.name === name);
      return `{name|${name}:}  {percent|${target?.ratio}% } {value|${target?.value}} `;
    },
    textStyle: {
      rich: {
        name: {
          width: 100,
        },
        percent: {
          width: 50,
        },
        value: {
          width: 30,
        },
      },
    },
  },
  series: [
    {
      type: "pie",
      radius: ["90%", "150%"],
      top: "center",
      avoidLabelOverlap: false,
      startAngle: 90,
      label: {
        show: true,
        position: "center",
        formatter: () => `{gray|总数}\n{black|${total}}`,
        rich: {
          gray: {
            color: "#999",
            fontSize: 14,
            lineHeight: 30,
          },
          black: {
            color: "#666",
            fontSize: 24,
            lineHeight: 30,
          },
        },
      },
      emphasis: {
        label: {
          show: true,
          fontSize: "20",
          fontWeight: "bold",
        },
      },
      itemStyle: {
        borderColor: "#fff",
        borderWidth: 5,
      },
      labelLine: {
        show: false,
      },
      data,
    },
  ],
});

type TableSearch = {
  _limit: number;
  _offset: number;
};
interface State {
  tableSearch: TableSearch;
  series: number[];
}
const initState: State = {
  tableSearch: {
    _limit: 5,
    _offset: 0,
  },
  series: [],
};
const reducers = {
  setTableSearch(state: State, tableSearch: TableSearch) {
    state.tableSearch = tableSearch;
  },
  setSeries(state: State, series: number[]) {
    state.series = series;
  },
};
export const CharRankPage = () => {
  const [{ tableSearch, series }, dispatch] = useSlice(reducers, initState);
  const [listCharRankState] = useCharRank({
    series,
  });

  const echartstotal =
    listCharRankState.result && listCharRankState.result.reduce((sum, item) => sum + item.deviceNum, 0);
  const topData = listCharRankState.result?.slice(0, 14);
  const topSum = topData?.reduce((sum, item) => sum + item.deviceNum, 0);
  const topRatio = topData?.reduce((sum, item) => sum + item.deviceRatio, 0);
  const ratio = 100 - topRatio;
  const count = echartstotal - topSum;
  const topEchartsData = topData?.map((item) => ({
    name: item.characterName,
    value: item.deviceNum,
    ratio: item.deviceRatio,
  }));
  const tableData = listCharRankState.result;

  const echartsData =
    listCharRankState.result?.length > 14
      ? [...topEchartsData, { name: "其他", value: count, ratio: ratio }]
      : topEchartsData;

  const option = buildEChartsOption(echartsData, echartstotal);
  return (
    <Card
      id="popularity-ranking"
      title={<Title handleSeriesChange={(newSeries: number[]) => dispatch.setSeries(newSeries)} />}
    >
      <EchartsContainer>
        <div style={{ display: "flex", alignItems: "center" }}>
          <Spin spinning={listCharRankState.loading}>
            <div className="chart" style={{ width: 400 }}>
              {echartsData && <ReactECharts option={option} />}
            </div>
          </Spin>
          <div style={{ flexGrow: 1 }}>
            <AdTable
              columns={charRankColumns}
              showColumnsFilter={false}
              loading={listCharRankState.loading}
              scroll={{ x: "max-content" }}
              dataSource={tableData}
              onChange={(props) => dispatch.setTableSearch({ ...tableSearch, ...props })}
              showHeader={false}
              pagination={{
                total: tableData?.length,
                current: tableSearch._offset / tableSearch._limit + 1,
                pageSize: tableSearch._limit,
              }}
            />
          </div>
        </div>
      </EchartsContainer>
    </Card>
  );
};
