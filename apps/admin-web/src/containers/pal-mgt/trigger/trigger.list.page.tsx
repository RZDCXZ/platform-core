import { ListTriggersRequest } from "@haivivi/pal-sdk-ts";
import { Empty } from "antd";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { useTriggerList } from "src/features/trigger";
import { useSearch } from "src/hook/search";

import { getTriggerColumns } from "./trigger.column";
import { TriggerSearchItems } from "./trigger.search";

type SearchFormProps = {
  onSearch: (values: ListTriggersRequest) => void;
  initialValues?: ListTriggersRequest;
};

const defaultQuery: ListTriggersRequest = { _limit: 10, _offset: 0, _sort: ListTriggersRequest.Sort.CREATE_AT_DESC };
const toQuery = (values): ListTriggersRequest => {
  return { ...defaultQuery, ...values };
};

const TriggerPage: React.FC = () => {
  const [search, setSearch] = useSearch<ListTriggersRequest>();
  const [listTriggersState, listTriggers] = useTriggerList(toQuery(search));

  const navigate = useNavigate();
  const { _limit: limit = 10, _offset: offset = 0 } = listTriggersState.request || {};
  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => {
    listTriggers(listTriggersState.request);
  };
  const TriggerColumns = getTriggerColumns({
    search,
  });
  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={TriggerSearchItems}
        onSearch={handleSearch}
        loading={listTriggersState.loading}
      />
      <AdTable
        columns={TriggerColumns}
        onAddNew={() => {
          navigate("/pal/trigger/new");
        }}
        title="触发器规则"
        loading={listTriggersState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listTriggersState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listTriggersState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
        locale={{ emptyText: <Empty description="暂无数据" /> }}
      />
    </>
  );
};

export default TriggerPage;
