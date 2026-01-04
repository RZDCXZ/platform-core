import { ListPublishMessagesRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { usePublishMessagesList } from "src/features/publish-message";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pal } from "src/services";

import { publishMessageColumns } from "./publish-messages.column";
import { publishMessagesSearchItems } from "./publish-messages.search";

type SearchValues = { createAt?: any } & ListPublishMessagesRequest;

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

const defaultQuery: ListPublishMessagesRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListPublishMessagesRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (props: SearchValues): ListPublishMessagesRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lte = dayjs(createAt[1].toISOString()).endOf("minute").toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const PublishMessageListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListPublishMessagesRequest.Sort.CREATE_AT_DESC });
  const [listPublishMessagesState, listPublishMessages] = usePublishMessagesList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listPublishMessagesState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listPublishMessages(listPublishMessagesState.request);

  const handleOpenEditor = () => {
    nav("/pal/messages/publish-messages/new");
  };

  const columns = publishMessageColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={publishMessagesSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listPublishMessagesState.loading}
      />
      <AdTable
        title="通知管理"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={listPublishMessagesState.loading}
        dataSource={listPublishMessagesState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        pagination={{
          total: listPublishMessagesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pal.listPublishMessages}
          args={listPublishMessagesState.request}
          columns={columns}
          filename={`BubblePal通知管理-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal通知管理列表导出"
          total={listPublishMessagesState.total}
        />
      )}
    </>
  );
};

export default PublishMessageListPage;
