import { DownloadOutlined } from "@ant-design/icons";
import { GetWeeklyTimelineRequest } from "@haivivi/pal-sdk-ts";
import { Button, Card, Flex, Space, Spin, Tooltip } from "antd";
import dayjs from "dayjs";
import LineChart from "echarts-for-react";
import { isArray } from "lodash";

import { DashboardDatepicker, presetRangeValues } from "src/components/dashboard-datepicker";
import { PermissionControl } from "src/components/permission-control";
import { ExportModal } from "src/components/xlsx-export-modal";
import { CharacterSelect } from "src/features/character";
import { ChatTopicSelect } from "src/features/chat-topic";
import { useWeeklyTimeline } from "src/features/daily-dashboard";
import { DeviceSeriesNoSelect } from "src/features/daily-dashboard/form";
import { ScopeSelect } from "src/features/pal-user";
import { useSlice } from "src/lib/react-slice";
import { pal } from "src/services";

import TitleContainer, { EchartsContainer } from "./title-container";

const Title = ({
  handleExport,
  handleCharacterChange,
  handleScopeChange,
  handleSeriesChange,
  handleDateChange,
  handleChatTopicChange,
}) => {
  return (
    <>
      <TitleContainer>
        <Flex align="center">
          <p>每周报告</p>
          <PermissionControl requiredRoles={["biz:work-report-admin"]}>
            <Tooltip title="导出">
              <Button type="link" size="large" onClick={handleExport}>
                <DownloadOutlined />
              </Button>
            </Tooltip>
          </PermissionControl>
        </Flex>
        <Flex>
          <Space size={16} align="center" style={{ padding: "10px 0" }}>
            <CharacterSelect style={{ width: "150px" }} placeholder="角色" onChange={handleCharacterChange} />
            <ScopeSelect
              style={{ width: "200px" }}
              placeholder="用户来源"
              onChange={handleScopeChange}
              maxTagCount={1}
              allowClear
            />
            <DeviceSeriesNoSelect style={{ width: "180px" }} onChange={handleSeriesChange} />
            <ChatTopicSelect style={{ width: "150px" }} placeholder="聊天主题" onChange={handleChatTopicChange} />
            <DashboardDatepicker
              pickerOptions={["thisWeek", "past5Weeks", "past10Weeks", "custom"]}
              onChange={(e) => handleDateChange(e)}
              defaultValue="past5Weeks"
            />
          </Space>
        </Flex>
      </TitleContainer>
    </>
  );
};
interface ChartData {
  xAxisData?: string[];
  seriesData?: SeriesData[];
}

interface SeriesData {
  name: string;
  data: number[];
  yAxisIndex: number;
}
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
    data: data.seriesData.map((item) => item.name),
  },
  grid: {
    right: "30%",
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: data.xAxisData.map((date) => {
      const [startT, endT] = date.split("_");
      const start = dayjs(startT).format("MM/DD");
      const end = dayjs(endT).format("MM/DD");
      return `${start} ~\n ${end}`;
    }),
    axisLabel: {
      interval: 0,
      formatter: function (value) {
        return value.split("\n").join("\n");
      },
      rotate: 45,
    },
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
const defaultQuery: GetWeeklyTimelineRequest = {
  startTime: dayjs(presetRangeValues.past5Weeks[0]).format("YYYY-MM-DD"),
  endTime: dayjs(presetRangeValues.past5Weeks[1]).format("YYYY-MM-DD"),
  characterId: "",
  userScopes: [],
  series: [],
};

type Search = GetWeeklyTimelineRequest & {
  timeRange: any;
};
type Character = GetWeeklyTimelineRequest & {
  characterId: any;
};

interface State {
  exportVisible: boolean;
  search: Search;
  character: Character;
  userScopes: string[];
  series: number[];
  legendSelected: Record<string, boolean>;
}
const initState: State = {
  exportVisible: false,
  search: {
    timeRange: presetRangeValues.past5Weeks,
  },
  character: {
    characterId: "",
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
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
  setSearch(state: State, search: Search) {
    state.search = search;
  },
  setCharacter(state: State, character: Character) {
    state.character = character;
  },
  setScope(state: State, scope: string[]) {
    state.userScopes = scope;
  },
  setSeries(state: State, series: number[]) {
    state.series = series;
  },
  setLegendSelected(state: State, selected: Record<string, boolean>) {
    state.legendSelected = selected;
  },
};
const toQuery = (values): GetWeeklyTimelineRequest => {
  const { timeRange, characterId, timezone, userScopes, series, ...rest } = values;
  if (timeRange && isArray(timeRange) && timeRange[0] && timeRange[1]) {
    rest.startTime = dayjs(timeRange[0]).format("YYYY-MM-DD");
    rest.endTime = dayjs(timeRange[1]).format("YYYY-MM-DD");
    rest.characterId = characterId;
    rest.userScopes = userScopes;
    rest.series = series;
  } else {
    rest.startTime = defaultQuery.startTime;
    rest.endTime = defaultQuery.endTime;
    rest.characterId = defaultQuery.characterId;
    rest.userScopes = defaultQuery.userScopes;
    rest.series = defaultQuery.series;
  }

  return { ...defaultQuery, ...rest, timezone };
};
const weeklyTimelineColumns = [
  {
    title: "日期",
    dataIndex: "cutoffTime",
    compute: (val: any) => val.replace("_", "~"),
  },
  {
    title: "在线设备数总数",
    dataIndex: "onlineDevicesCount",
  },
  {
    title: "激活设备",
    dataIndex: "activatedDevicesCount",
  },
  {
    title: "设备在线率",
    dataIndex: "onlineRate",
  },
  {
    title: "总激活设备",
    dataIndex: "totalActivatedDevices",
  },
  {
    title: "每设备平均对话轮次",
    dataIndex: "averageConversationRounds",
  },
  {
    title: "人类输入字数和",
    dataIndex: "humanInputWordsTotal",
  },
  {
    title: "AI输出字数和",
    dataIndex: "aiOutputWordsTotal",
  },
];
export const WeeklyTimelinePage = () => {
  console.log("week", [dayjs().startOf("week"), dayjs().endOf("week")]);
  const [{ exportVisible, search, character, userScopes, series, legendSelected }, dispatch] = useSlice(
    reducers,
    initState
  );
  const timezone = dayjs.tz.guess();
  const [listWeeklyTimeline] = useWeeklyTimeline(toQuery({ ...search, ...character, timezone, userScopes, series }));
  let chartData: ChartData = {};
  if (listWeeklyTimeline.result && listWeeklyTimeline.result.length) {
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
    const groupedData = groupByProperty(listWeeklyTimeline.result);

    const xAxisData = groupedData?.cutoffTime;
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

  let filenameSupplement = "";
  if (search.timeRange && isArray(search.timeRange) && search.timeRange[0] && search.timeRange[1]) {
    const startDate = dayjs(search.timeRange[0]).format("YYYYMMDD");
    const endDate = dayjs(search.timeRange[1]).format("YYYYMMDD");
    filenameSupplement = startDate === endDate ? endDate : `${startDate}-${endDate}`;
  }
  const exportFilename = filenameSupplement
    ? `每周报告数据_${filenameSupplement}_${dayjs().format("YYYY-MM-DD")}.xlsx`
    : `每周报告数据_${dayjs().format("YYYY-MM-DD")}.xlsx`;

  return (
    <Card
      id="weekly-report"
      title={
        <Title
          handleExport={dispatch.openExport}
          handleCharacterChange={(characterId: any) => dispatch.setCharacter({ ...character, characterId })}
          handleScopeChange={(newScope: string[]) => {
            dispatch.setScope(newScope);
          }}
          handleSeriesChange={(newSeries: number[]) => {
            dispatch.setSeries(newSeries);
          }}
          handleDateChange={(timeRange: any) => dispatch.setSearch({ ...search, timeRange })}
          handleChatTopicChange={(chatTopicId: any) => dispatch.setSearch({ ...search, chatTopicId })}
        />
      }
    >
      <EchartsContainer>
        <Spin spinning={listWeeklyTimeline.loading}>
          <div className="chart">
            {listWeeklyTimeline.result && listWeeklyTimeline.result.length > 0 && (
              <LineChart
                option={buildEChartsOption(chartData, legendSelected)}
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
      {exportVisible && (
        <ExportModal
          api={pal.getWeeklyTimeline}
          args={listWeeklyTimeline.request}
          columns={weeklyTimelineColumns}
          filename={exportFilename}
          onClose={dispatch.closeExport}
          title="每周报告数据导出"
          total={listWeeklyTimeline.total}
        />
      )}
    </Card>
  );
};
