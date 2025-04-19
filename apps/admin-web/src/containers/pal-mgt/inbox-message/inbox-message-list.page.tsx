import { ListInboxMessagesRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useInboxMessagesList } from 'src/features/inbox-message';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { pal } from 'src/services';

import { inboxMessageColumns } from './inbox-message.column';
import { inboxMessageSearchItems } from './inbox-message.search';

type SearchValues = {
  createAt?: any;
} & ListInboxMessagesRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListInboxMessagesRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListInboxMessagesRequest.Sort.CREATE_AT_DESC,
};

type State = {
  exportVisible: boolean;
};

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

const toQuery = (props: SearchValues): ListInboxMessagesRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const InboxMessageListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListInboxMessagesRequest.Sort.CREATE_AT_DESC });
  const [listInboxMessagesState, listInboxMessages] = useInboxMessagesList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listInboxMessagesState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listInboxMessages(listInboxMessagesState.request);
  const columns = inboxMessageColumns({ search });

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={inboxMessageSearchItems}
        onSearch={handleSearch}
        loading={listInboxMessagesState.loading}
      />
      <AdTable
        columns={columns}
        title="站内信"
        loading={listInboxMessagesState.loading}
        dataSource={listInboxMessagesState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listInboxMessagesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pal.listInboxMessages}
          args={listInboxMessagesState.request}
          columns={columns}
          filename={`BubblePal站内信列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal站内信列表导出"
          total={listInboxMessagesState.total}
        />
      )}
    </>
  );
};

export default InboxMessageListPage;
