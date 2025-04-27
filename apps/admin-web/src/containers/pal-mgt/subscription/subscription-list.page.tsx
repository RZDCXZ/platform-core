import { ListSubscriptionsRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { listExpanSubscriptions, useSubscriptionList } from 'src/features/subscription';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';

import { subscriptionColumns } from './subscription.column';
import { subscriptionSearchItems } from './subscription.search';

type SearchValues = {
  nextRenewAt?: any;
  createAt?: any;
} & ListSubscriptionsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

interface State {
  exportVisible: boolean;
}

const initState: State = {
  exportVisible: false,
};

const reducers = {
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

const defaultQuery: ListSubscriptionsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListSubscriptionsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (props: SearchValues): ListSubscriptionsRequest => {
  const { nextRenewAt, createAt, ...rest } = props;
  if (nextRenewAt && isArray(nextRenewAt) && nextRenewAt[0] && nextRenewAt[1]) {
    rest.nextRenewAt_gt = dayjs(nextRenewAt[0].toISOString()).startOf('minute').toISOString();
    rest.nextRenewAt_lte = dayjs(nextRenewAt[1].toISOString()).endOf('minute').toISOString();
  } else if (nextRenewAt === null) {
    rest.nextRenewAt_gt = undefined;
    rest.nextRenewAt_lte = undefined;
  }
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const SubscriptionListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListSubscriptionsRequest.Sort.CREATE_AT_DESC });
  const [listSubscriptionState, listSubscription] = useSubscriptionList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listSubscriptionState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listSubscription(listSubscriptionState.request);
  const columns = subscriptionColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={subscriptionSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listSubscriptionState.loading}
      />
      <AdTable
        title="订阅管理"
        columns={columns}
        loading={listSubscriptionState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listSubscriptionState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listSubscriptionState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanSubscriptions}
          args={listSubscriptionState.request}
          columns={columns}
          filename={`BubblePal订阅列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal订单导出"
          total={listSubscriptionState.total}
        />
      )}
    </>
  );
};

export default SubscriptionListPage;
