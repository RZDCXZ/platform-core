import { ListPlansRequest } from "@haivivi/pal-sdk-ts";
import { Button } from "antd";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { usePlanList } from "src/features/plan";
import { useSearch } from "src/hook/search";

import { getPlanColumns } from "./plan.column";
import { planSearchItems } from "./plan.search";

type SearchValues = {
  channel?: string;
} & ListPlansRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListPlansRequest.Sort.UPDATE_AT_DESC };
const toQuery = (values: SearchValues): ListPlansRequest => {
  const { channel, ...rest } = values;
  return { ...defaultQuery, ...rest, channels: [channel] };
};

const PlanListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>();
  const nagivate = useNavigate();

  const [listPlansState, listPlans] = usePlanList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listPlansState.request || {};

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listPlans(listPlansState.request);

  const planColumns = getPlanColumns();

  return (
    <>
      <SearchForm
        searchItems={planSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listPlansState.loading}
      />
      <AdTable
        loading={listPlansState.loading}
        title="套餐管理"
        columns={planColumns}
        dataSource={listPlansState.result}
        scroll={{ x: "max-content" }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        extraTools={
          <Button
            loading={listPlansState.loading}
            type="primary"
            onClick={() => {
              nagivate("new");
            }}
          >
            新建
          </Button>
        }
        pagination={{
          total: listPlansState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default PlanListPage;
