import { DownloadOutlined } from '@ant-design/icons';
import { AggregateCharDailyRankRequest } from '@haivivi/pal-sdk-ts';
import { Button, Card, Flex, Tooltip } from 'antd';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { isArray, orderBy } from 'lodash';
import { useMemo } from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { DashboardDatepicker, presetRangeValues } from 'src/components/dashboard-datepicker';
import { PermissionControl } from 'src/components/permission-control';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useDailyRank } from 'src/features/daily-dashboard';
import { useSlice } from 'src/lib/react-slice';
import { ListCharDailyRank } from 'src/services';

import { charDailyRankColumns } from './char-daily-rank.columns';
import TitleContainer from './title-container';

dayjs.extend(utc);
dayjs.extend(timezone);
const Title = ({ onExportClick, onChangeDate }) => {
  return (
    <TitleContainer>
      <Flex align="center">
        <p>角色每日活跃度</p>
        <PermissionControl requiredRoles={['biz:work-report-admin']}>
          <Tooltip title="导出">
            <Button type="link" size="large" onClick={onExportClick}>
              <DownloadOutlined />
            </Button>
          </Tooltip>
        </PermissionControl>
      </Flex>
      <DashboardDatepicker
        pickerOptions={['yesterday', 'past7Days', 'past30Days', 'custom']}
        onChange={(e) => onChangeDate(e)}
        defaultValue="past30Days"
        format="YYYY-MM-DD"
      />
    </TitleContainer>
  );
};

const defaultQuery: AggregateCharDailyRankRequest = {
  startTime: dayjs(presetRangeValues.past30Days[0]).format('YYYY-MM-DD'),
  endTime: dayjs(presetRangeValues.past30Days[1]).format('YYYY-MM-DD'),
};

type Search = AggregateCharDailyRankRequest & {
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
  tableSearch: TableSearch;
}

const initState: State = {
  exportVisible: false,
  search: {
    timeRange: presetRangeValues.past30Days,
  },
  tableSearch: {
    _limit: 5,
    _offset: 0,
    _sort: '-dailyConversationCountAgg',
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
  setTableSearch(state: State, tableSearch: TableSearch) {
    state.tableSearch = tableSearch;
  },
};

const toQuery = (values: Search, timezone): AggregateCharDailyRankRequest => {
  const { timeRange, ...rest } = values;

  if (timeRange && isArray(timeRange) && timeRange[0] && timeRange[1]) {
    rest.startTime = dayjs(timeRange[0]).format('YYYY-MM-DD');
    rest.endTime = dayjs(timeRange[1]).format('YYYY-MM-DD');
  } else {
    rest.startTime = defaultQuery.startTime;
    rest.endTime = defaultQuery.endTime;
  }
  return { ...defaultQuery, ...rest, timezone };
};

export const CharDailyRankLegacyPage = () => {
  const [{ exportVisible, tableSearch, search }, dispatch] = useSlice(reducers, initState);

  const timezone = dayjs.tz.guess();
  const [listCharDailyRankState] = useDailyRank(toQuery(search, timezone));

  const activityData = useMemo(() => {
    if (!listCharDailyRankState.result) return [];

    const _sort = tableSearch._sort || initState.tableSearch._sort;
    const sortBy = _sort.startsWith('-') ? _sort.slice(1) : _sort;
    const sortOrder = _sort.startsWith('-') ? 'desc' : 'asc';

    return orderBy(listCharDailyRankState.result, [sortBy], [sortOrder]);
  }, [listCharDailyRankState, tableSearch]);

  let filenameSupplement = '';
  if (search.timeRange && isArray(search.timeRange) && search.timeRange[0] && search.timeRange[1]) {
    const startDate = dayjs(search.timeRange[0]).format('YYYYMMDD');
    const endDate = dayjs(search.timeRange[1]).format('YYYYMMDD');
    filenameSupplement = startDate === endDate ? endDate : `${startDate}-${endDate}`;
  }
  const filename = filenameSupplement
    ? `角色活跃度排名_${filenameSupplement}_${dayjs().format('YYYY-MM-DD')}.xlsx`
    : `角色活跃度排名_${dayjs().format('YYYY-MM-DD')}.xlsx`;

  return (
    <Card
      id="daily-activity"
      title={
        <Title
          onExportClick={dispatch.openExport}
          onChangeDate={(timeRange: any) => dispatch.setSearch({ ...search, timeRange })}
        />
      }
    >
      <AdTable
        columns={charDailyRankColumns}
        showColumnsFilter={false}
        loading={listCharDailyRankState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={activityData}
        onChange={(props) => dispatch.setTableSearch({ ...tableSearch, ...props })}
        showHeader={false}
        pagination={{
          total: listCharDailyRankState.total,
          current: tableSearch._offset / tableSearch._limit + 1,
          pageSize: tableSearch._limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={ListCharDailyRank}
          args={listCharDailyRankState.request}
          columns={charDailyRankColumns}
          filename={filename}
          onClose={dispatch.closeExport}
          title="角色活跃度排名导出"
          total={listCharDailyRankState.total}
        />
      )}
    </Card>
  );
};
