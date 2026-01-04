import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ListResourcePolicyQuery, listResourcePolicys, ResourcePolicy } from "src/features/resource-policy";
import { useSearch } from "src/hook/search";

import { getResourcePolicyColumns } from "./resource-policy.column";
import { resourcePolicySearchItems } from "./resource-policy.search";

export type ListResourcePolicyRequest = ListResourcePolicyQuery;
type SearchValues = ListResourcePolicyRequest & {
  scope?: string;
  scopeLevel?: string;
  resource?: string;
  resourceType?: string;
};

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: SearchValues = { limit: 10, offset: 0, sort: "displayOrder" };

const toQuery = (values: SearchValues): ListResourcePolicyRequest => {
  const { scope, scopeLevel, ...rest } = values;
  // 将 scope 和 resource 转换为对应的类型
  if (scope || scopeLevel) {
    rest.scopes = [`${scopeLevel || ""}:${scope || ""}`];
  }
  return { ...defaultQuery, ...rest };
};

const ResourcePolicyListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ sort: "displayOrder" });
  const [data, setData] = React.useState<ResourcePolicy[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const columns = getResourcePolicyColumns({ search });
  const getResourcePolicys = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listResourcePolicys(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getResourcePolicys();
  }, [shouldFetch]);
  const handleSearch: SearchFormProps["onSearch"] = (values: SearchValues) => {
    setSearch({
      ...search,
      offset: 0,
      ...values,
    });
    setShouldFetch(true);
  };

  const handleOpenEditor = () => {
    nav("/portal/resource-policy/new");
  };
  return (
    <>
      <SearchForm
        searchItems={resourcePolicySearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={loading}
      />

      <AdTable
        loading={loading}
        title="资源访问策略"
        onAddNew={handleOpenEditor}
        columns={columns}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as "createAt" | "-createAt" | "updateAt" | "-updateAt" | "displayOrder" | "-displayOrder",
          });
        }}
        onRefresh={getResourcePolicys}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default ResourcePolicyListPage;
