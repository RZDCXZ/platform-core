import { ListLeadsRequest } from "@haivivi/pms-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useLeadsList } from "src/features/leads";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { getLeadsColumns } from "./leads.column";
import leadsSearchItems from "./leads.search";

type SearchValues = {
  activeAt?: any;
} & ListLeadsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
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

const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListLeadsRequest.Sort.UPDATE_AT_DESC };

const toQuery = (values: SearchValues): ListLeadsRequest => {
  const { activeAt, _sort, ...rest } = values;
  if (activeAt && isArray(activeAt) && activeAt[0] && activeAt[1]) {
    rest["createAt_gt"] = dayjs(values.activeAt[0].toISOString()).startOf("minute").toISOString();
    rest["createAt_lt"] = dayjs(values.activeAt[1].toISOString()).endOf("minute").toISOString();
  } else if (values.activeAt === null) {
    rest["createAt_gt"] = undefined;
    rest["createAt_lt"] = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const LeadsListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListLeadsRequest.Sort.UPDATE_AT_DESC });

  const [listLeadsState, listLeads] = useLeadsList(toQuery(search));

  const { _limit: limit = 10, _offset: offset = 0 } = listLeadsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listLeads(listLeadsState.request);

  const leadColumns = getLeadsColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={leadsSearchItems}
        onSearch={handleSearch}
        initialValues={search}
        loading={listLeadsState.loading}
      />
      <AdTable
        loading={listLeadsState.loading}
        title="订阅邮箱"
        columns={leadColumns}
        dataSource={listLeadsState.result}
        scroll={{ x: "max-content" }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listLeadsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listLeads}
          args={listLeadsState.request}
          columns={leadColumns}
          filename={`订阅邮箱-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="订阅邮箱导出"
          total={listLeadsState.total}
        />
      )}
    </>
  );
};

export default LeadsListPage;
