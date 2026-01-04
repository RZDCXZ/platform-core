import { ListCampaignRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useCampaignsList } from "src/features/campaigns";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { listCampaignsExtra } from "src/services";

import { CampaignsColumns } from "./campaigns.column";
import { campaignsSearchItems } from "./campaigns.search";

type SearchValues = { planId?: string } & ListCampaignRequest;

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

const defaultQuery: ListCampaignRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListCampaignRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (props: SearchValues): ListCampaignRequest => {
  const { planId, ...rest } = props;

  const query: ListCampaignRequest = {
    ...rest,
  };

  if (planId) {
    query["freePlan.id"] = planId;
  }

  return { ...defaultQuery, ...query };
};

const CampaignsListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListCampaignRequest.Sort.CREATE_AT_DESC });
  const [listCampaignsState, listCampaigns] = useCampaignsList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listCampaignsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listCampaigns(listCampaignsState.request);

  const handleOpenEditor = () => {
    nav("/pal/gtm/campaigns/new");
  };

  const columns = CampaignsColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={campaignsSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listCampaignsState.loading}
      />
      <AdTable
        title="促销管理"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={listCampaignsState.loading}
        dataSource={listCampaignsState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        pagination={{
          total: listCampaignsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listCampaignsExtra}
          args={listCampaignsState.request}
          columns={columns}
          filename={`BubblePal促销-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal促销列表导出"
          total={listCampaignsState.total}
        />
      )}
    </>
  );
};

export default CampaignsListPage;
