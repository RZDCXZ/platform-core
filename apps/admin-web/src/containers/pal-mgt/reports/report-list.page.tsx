import { ListReportsRequest } from '@haivivi/pal-sdk-ts';
import { message } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useReportsList } from 'src/features/report';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { ExpanReport, pal } from 'src/services';

import { getReportsColumns } from './report.column';
import { reportSearchItems } from './report.search';
import { ReportView } from './report.view';

type SearchValues = {
  timeAt?: any;
} & ListReportsRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListReportsRequest = { _limit: 10, _offset: 0, _sort: ListReportsRequest.Sort.START_AT_DESC };

type State = {
  drawerVisible: boolean;
  report?: ExpanReport;
};

const initState: State = {
  drawerVisible: false,
};

const reducers = {
  openDrawer(state: State, report: ExpanReport) {
    state.report = report;
    state.drawerVisible = true;
  },
  closeDrawer(state: State) {
    state.drawerVisible = false;
  },
};

const toQuery = (props: SearchValues): ListReportsRequest => {
  const { timeAt, ...rest } = props;
  if (timeAt && isArray(timeAt) && timeAt[0] && timeAt[1]) {
    rest.startAt_gte = dayjs(props.timeAt[0].toISOString()).startOf('minute').toISOString();
    rest.endAt_lte = dayjs(props.timeAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.timeAt === null) {
    rest.startAt_gte = undefined;
    rest.endAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const ReportListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>();
  const [listReportsState, listReports] = useReportsList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listReportsState.request || {};
  const [{ drawerVisible, report: editedReport }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listReports(listReportsState.request);

  const handleReleae = (report: ExpanReport) => {
    pal.releaseReport({ reportId: report.id }).then(() => {
      message.success('发布成功');
      handleRefresh();
    });
  };

  const reportsColumns = getReportsColumns({
    onView: (report) => dispatch.openDrawer(report),
    onRelease: handleReleae,
    search,
  });

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={reportSearchItems}
        onSearch={handleSearch}
        loading={listReportsState.loading}
      />
      <AdTable
        columns={reportsColumns}
        title="报告管理"
        loading={listReportsState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listReportsState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listReportsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {drawerVisible && <ReportView report={editedReport} onClose={dispatch.closeDrawer} />}
    </>
  );
};

export default ReportListPage;
