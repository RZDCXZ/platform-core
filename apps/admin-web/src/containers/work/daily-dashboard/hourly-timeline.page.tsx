import { GetHourlyTimelineRequest } from "@haivivi/pal-sdk-ts";
import { Card, Flex, Space, Spin } from "antd";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import LineChart from "echarts-for-react";
import { isArray } from "lodash";

import { DashboardDatepicker, presetRangeValues } from "src/components/dashboard-datepicker";
import { ChatTopicSelect } from "src/features/chat-topic";
import { useHourlyTimelineline } from "src/features/daily-dashboard";
import { DeviceSeriesNoSelect } from "src/features/daily-dashboard/form";
import { ScopeSelect } from "src/features/pal-user";
import { useSlice } from "src/lib/react-slice";

import TitleContainer, { EchartsContainer } from "./title-container";

dayjs.extend(utc);
dayjs.extend(timezone);

const Title = ({ onChangeDate, handleScopeChange, handleSeriesChange, handleChatTopicChange }) => {
  return (
    <>
      <TitleContainer>
        <p>活跃度时序图</p>
        <Flex>
          <Space size={16} align="center" style={{ padding: "10px 0" }}>
            <ScopeSelect
              style={{ width: "200px" }}
              placeholder="用户来源"
              onChange={handleScopeChange}
              maxTagCount={1}
              allowClear
            />
            <DeviceSeriesNoSelect style={{ width: "180px" }} placeholder="系列" onChange={handleSeriesChange} />
            <ChatTopicSelect style={{ width: "150px" }} placeholder="聊天主题" onChange={handleChatTopicChange} />
            <DashboardDatepicker
              pickerOptions={["yesterday", "past24Hours", "past72Hours", "custom"]}
              onChange={(e) => onChangeDate(e)}
              defaultValue="yesterday"
              showTime
              format="YYYY-MM-DD HH"
            />
          </Space>
        </Flex>
      </TitleContainer>
    </>
  );
};

type Search = GetHourlyTimelineRequest & {
  timeRange: any;
};

const defaultQuery: GetHourlyTimelineRequest = {
  startTime: dayjs(presetRangeValues.yesterday[0]).format("YYYY-MM-DD HH"),
  endTime: dayjs(presetRangeValues.yesterday[1]).format("YYYY-MM-DD HH"),
  userScopes: [],
  series: [],
};

interface State {
  search: Search;
  userScopes: string[];
  series: number[];
  legendSelected: Record<string, boolean>;
}
interface ChartData {
  xAxisData?: string[];
  seriesData?: SeriesData[];
}

interface SeriesData {
  name: string;
  data: number[];
  yAxisIndex: number;
}
const initState: State = {
  search: {
    timeRange: presetRangeValues.yesterday,
  },
  userScopes: [],
  series: [],
  legendSelected: {
    在线设备数总数: true,
    激活设备: true,
    设备在线率: true,
    总激活设备: false,
    每设备平均对话轮次: false,
    人类输入字数和: false,
    AI输出字数和: false,
  },
};

const reducers = {
  setSearch(state: State, search: Search) {
    state.search = search;
  },
  setUserScopes(state: State, userScopes: string[]) {
    state.userScopes = userScopes;
  },
  setSeries(state: State, series: number[]) {
    state.series = series;
  },
  setLegendSelected(state: State, selected: Record<string, boolean>) {
    state.legendSelected = selected;
  },
};

const toQuery = (values: Search, timezone, userScopes, series): GetHourlyTimelineRequest => {
  const { timeRange, ...rest } = values;

  if (timeRange && isArray(timeRange) && timeRange[0] && timeRange[1]) {
    rest.startTime = dayjs(timeRange[0]).format("YYYY-MM-DD HH");
    rest.endTime = dayjs(timeRange[1]).format("YYYY-MM-DD HH");
    rest.userScopes = userScopes;
    rest.series = series;
  } else {
    rest.startTime = defaultQuery.startTime;
    rest.endTime = defaultQuery.endTime;
    rest.userScopes = defaultQuery.userScopes;
    rest.series = defaultQuery.series;
  }

  return { ...defaultQuery, ...rest, timezone };
};

const buildEChartsOption = (data: ChartData, legendSelected: Record<string, boolean>) => ({
  tooltip: {
    trigger: "axis",
    formatter: (params) => {
      let res = params[0]?.name;
      params.forEach((item) => {
        let seriesIndex = item.seriesIndex;
        let yAxisIndex = data.seriesData[seriesIndex].yAxisIndex;
        let valueSuffix = yAxisIndex === 1 ? "%" : "";
        res += `<br/>${item.marker}${item.seriesName}: ${item.value}${valueSuffix}`;
      });
      return res;
    },
  },
  legend: {
    type: "scroll",
    orient: "vertical",
    right: "2%",
    bottom: "20%",
    itemWidth: 10,
    itemHeight: 10,
    icon: "circle",
    selected: legendSelected,
    data: data?.seriesData?.map((item) => item.name),
  },
  grid: {
    right: "30%",
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: data.xAxisData,
  },
  yAxis: [
    {
      type: "value",
      position: "left",
      axisLine: {
        show: true,
        lineStyle: {
          color: "#8c8f98",
          type: "dashed",
        },
      },
      axisLabel: {
        formatter: "{value}",
      },
    },
    {
      type: "value",
      position: "right",
      axisLine: {
        show: true,
        lineStyle: {
          color: "#8c8f98",
          type: "dashed",
        },
      },
      axisLabel: {
        formatter: "{value}%",
      },
    },
  ],
  series: data.seriesData.map((series) => ({
    name: series.name,
    type: "line",
    smooth: true,
    data: series.data,
    yAxisIndex: series.yAxisIndex,
  })),
});

export const HourlyTimelinePage = () => {
  const [{ search, userScopes, series, legendSelected }, dispatch] = useSlice(reducers, initState);

  const timezone = dayjs.tz.guess();
  const [listHourlyTimelineline] = useHourlyTimelineline(toQuery(search, timezone, userScopes, series));

  let chartData: ChartData = {};
  if (listHourlyTimelineline.result && listHourlyTimelineline.result.length) {
    const groupByProperty = (dataArray) => {
      return dataArray.reduce((item, current) => {
        Object.keys(current).forEach((key) => {
          if (!item[key]) {
            item[key] = [];
          }
          item[key].push(current[key]);
        });
        return item;
      }, {});
    };
    const groupedData = groupByProperty(listHourlyTimelineline.result);

    const xAxisData = groupedData?.cutoffTime?.map((item: any) => {
      return dayjs(item).format("HH:mm");
    });
    chartData = {
      xAxisData,
      seriesData: [
        {
          name: "在线设备数总数",
          data: groupedData.onlineDevicesCount || [],
          yAxisIndex: 0,
        },
        {
          name: "激活设备",
          data: groupedData.activatedDevicesCount || [],
          yAxisIndex: 0,
        },
        {
          name: "设备在线率",
          data: groupedData.onlineRate || [],
          yAxisIndex: 1,
        },
        {
          name: "总激活设备",
          data: groupedData.totalActivatedDevices || [],
          yAxisIndex: 0,
        },
        {
          name: "每设备平均对话轮次",
          data: groupedData.averageConversationRounds || [],
          yAxisIndex: 0,
        },
        {
          name: "人类输入字数和",
          data: groupedData.humanInputWordsTotal || [],
          yAxisIndex: 0,
        },
        {
          name: "AI输出字数和",
          data: groupedData.aiOutputWordsTotal || [],
          yAxisIndex: 0,
        },
      ],
    };
  }
  return (
    <Card
      id="activity-timeline"
      title={
        <Title
          onChangeDate={(timeRange: any) => dispatch.setSearch({ ...search, timeRange })}
          handleScopeChange={(newScope: string[]) => dispatch.setUserScopes(newScope)}
          handleSeriesChange={(newSeries: number[]) => dispatch.setSeries(newSeries)}
          handleChatTopicChange={(chatTopicId: any) => dispatch.setSearch({ ...search, chatTopicId })}
        />
      }
    >
      <EchartsContainer>
        <Spin spinning={listHourlyTimelineline.loading}>
          <div className="chart">
            {listHourlyTimelineline.result && listHourlyTimelineline.result.length > 0 && (
              <LineChart
                option={(chartData && buildEChartsOption(chartData, legendSelected)) || {}}
                onEvents={{
                  legendselectchanged: (params) => {
                    dispatch.setLegendSelected(params.selected);
                  },
                }}
              />
            )}
          </div>
        </Spin>
      </EchartsContainer>
    </Card>
  );
};
