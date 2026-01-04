import { Empty } from "antd";
import { isArray } from "lodash";
import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { listResource, ListResourceQuery, Resource } from "src/features/resource";
import { hasPermission } from "src/features/role";
import { useSession } from "src/features/session";
import { useSearch } from "src/hook/search";

import { getResourceColumns, ListRequest, SearchValues } from "./resource.columns";
import { ResourceFilterItems } from "./resource.search";

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: "-createAt",
};
const toQuery = (props: SearchValues): ListResourceQuery => {
  return {
    ...defaultQuery,
    ...props,
    labelIds: isArray(props.labelIds) ? props.labelIds : [props.labelIds],
  };
};

const ResourcePage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<ListRequest>({
    sort: "-createAt",
  });
  const [data, setData] = React.useState<Resource[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const getResource = async () => {
    if (!shouldFetch) return;
    setLoading(true);

    const res = await listResource(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getResource();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps["onSearch"] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const handleOpenEditor = () => {
    navigate(`/portal/resource-mgt/resources/new`);
  };

  const columns = getResourceColumns({ search });
  const session = useSession();
  return (
    <>
      <SearchForm initialValues={search} searchItems={ResourceFilterItems} onSearch={handleSearch} loading={loading} />
      <AdTable
        columns={columns}
        showColumnsFilter={false}
        onAddNew={
          hasPermission("/portal/resource-mgt/resources/create", session.user.roles || [])
            ? handleOpenEditor
            : undefined
        }
        title="资源管理"
        loading={loading}
        scroll={{ x: "max-content" }}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as "-createAt" | "createAt" | "updateAt" | "-updateAt",
          });
        }}
        onRefresh={getResource}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
        locale={{ emptyText: <Empty description="暂无数据" /> }}
      />
    </>
  );
};

export default ResourcePage;
