import { DownloadOutlined } from "@ant-design/icons";
import { GetCharStatsRequest } from "@haivivi/pal-sdk-ts";
import { Button, Card, Flex, Space, Tooltip } from "antd";
import dayjs from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { isArray, orderBy } from "lodash";
import { useMemo } from "react";

import { AdTable } from "src/components/antd/ad-table";
import { DashboardDatepicker, presetRangeValues } from "src/components/dashboard-datepicker";
import { PermissionControl } from "src/components/permission-control";
import { ExportModal } from "src/components/xlsx-export-modal";
import { ChatTopicSelect } from "src/features/chat-topic";
import { DeviceSeriesNoSelect, useCharStats } from "src/features/daily-dashboard";
import { ScopeSelect } from "src/features/pal-user";
import { useSlice } from "src/lib/react-slice";
import { ListCharStats } from "src/services";

import { charStatsColumns } from "./char-stats.columns";
import TitleContainer from "./title-container";

dayjs.extend(utc);
dayjs.extend(timezone);
const Title = ({ onExportClick, onChangeDate, handleScopeChange, handleSeriesChange, handleChatTopicChange }) => {
  return (
    <TitleContainer>
      <Flex align="center">
        <p>角色每日活跃度</p>
        <PermissionControl requiredRoles={["biz:work-report-admin"]}>
          <Tooltip title="导出">
            <Button type="link" size="large" onClick={onExportClick}>
              <DownloadOutlined />
            </Button>
          </Tooltip>
        </PermissionControl>
      </Flex>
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
            pickerOptions={["yesterday", "past7Days", "past30Days", "custom"]}
            onChange={(e) => onChangeDate(e)}
            defaultValue="past30Days"
            format="YYYY-MM-DD"
          />
        </Space>
      </Flex>
    </TitleContainer>
  );
};

const defaultQuery: GetCharStatsRequest = {
  startTime: dayjs(presetRangeValues.past30Days[0]).format("YYYY-MM-DD"),
  endTime: dayjs(presetRangeValues.past30Days[1]).format("YYYY-MM-DD"),
};

type Search = GetCharStatsRequest & {
  timeRange: any;
};

type TableSearch = {
  _limit: number;
  _offset: number;
  _sort: string;
};
interface State {
  exportVisible: boolean;
  search: Search;
  userScopes: string[];
  series: number[];
  tableSearch: TableSearch;
}

const initState: State = {
  exportVisible: false,
  search: {
    timeRange: presetRangeValues.past30Days,
  },
  userScopes: [],
  series: [],
  tableSearch: {
    _limit: 5,
    _offset: 0,
    _sort: "-dailyConversationCountAgg",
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
  setUserScopes(state: State, userScopes: string[]) {
    state.userScopes = userScopes;
  },
  setSeries(state: State, series: number[]) {
    state.series = series;
  },
  setTableSearch(state: State, tableSearch: TableSearch) {
    state.tableSearch = tableSearch;
  },
};

const toQuery = (values: Search, timezone, userScopes, series): GetCharStatsRequest => {
  const { timeRange, ...rest } = values;

  if (timeRange && isArray(timeRange) && timeRange[0] && timeRange[1]) {
    rest.startTime = dayjs(timeRange[0]).format("YYYY-MM-DD");
    rest.endTime = dayjs(timeRange[1]).format("YYYY-MM-DD");
    rest.userScopes = userScopes;
    rest.series = series;
  } else {
    rest.startTime = defaultQuery.startTime;
    rest.endTime = defaultQuery.endTime;
    rest.userScopes = defaultQuery.userScopes;
    rest.series = defaultQuery.series;
  }

  const query = {
    ...defaultQuery,
    ...rest,
    timezone,
  };

  return query;
};

export const CharStatsPage = () => {
  const [{ exportVisible, tableSearch, search, userScopes, series }, dispatch] = useSlice(reducers, initState);

  const timezone = dayjs.tz.guess();
  const [listCharStatsState] = useCharStats(toQuery(search, timezone, userScopes, series));

  const activityData = useMemo(() => {
    if (!listCharStatsState.result) return [];

    const _sort = tableSearch._sort || initState.tableSearch._sort;
    const sortBy = _sort.startsWith("-") ? _sort.slice(1) : _sort;
    const sortOrder = _sort.startsWith("-") ? "desc" : "asc";

    return orderBy(listCharStatsState.result, [sortBy], [sortOrder]);
  }, [listCharStatsState, tableSearch]);

  let filenameSupplement = "";
  if (search.timeRange && isArray(search.timeRange) && search.timeRange[0] && search.timeRange[1]) {
    const startDate = dayjs(search.timeRange[0]).format("YYYYMMDD");
    const endDate = dayjs(search.timeRange[1]).format("YYYYMMDD");
    filenameSupplement = startDate === endDate ? endDate : `${startDate}-${endDate}`;
  }
  const filename = filenameSupplement
    ? `角色活跃度排名_${filenameSupplement}_${dayjs().format("YYYY-MM-DD")}.xlsx`
    : `角色活跃度排名_${dayjs().format("YYYY-MM-DD")}.xlsx`;

  return (
    <Card
      id="daily-activity"
      title={
        <Title
          onExportClick={dispatch.openExport}
          handleScopeChange={(userScopes: string[]) => dispatch.setUserScopes(userScopes)}
          handleSeriesChange={(series: number[]) => dispatch.setSeries(series)}
          onChangeDate={(timeRange: any) => dispatch.setSearch({ ...search, timeRange })}
          handleChatTopicChange={(chatTopicId: string) => dispatch.setSearch({ ...search, chatTopicId })}
        />
      }
    >
      <AdTable
        columns={charStatsColumns}
        showColumnsFilter={false}
        loading={listCharStatsState.loading}
        scroll={{ x: "max-content" }}
        dataSource={activityData}
        onChange={(props) => dispatch.setTableSearch({ ...tableSearch, ...props })}
        showHeader={false}
        pagination={{
          total: listCharStatsState.total,
          current: tableSearch._offset / tableSearch._limit + 1,
          pageSize: tableSearch._limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={ListCharStats}
          args={listCharStatsState.request}
          columns={charStatsColumns}
          filename={filename}
          onClose={dispatch.closeExport}
          title="角色活跃度排名导出"
          total={listCharStatsState.total}
        />
      )}
    </Card>
  );
};
