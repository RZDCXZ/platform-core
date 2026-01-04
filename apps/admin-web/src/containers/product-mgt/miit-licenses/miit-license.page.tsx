import { ListMiitLicensesRequest } from "@haivivi/pms-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { useMIITLicensesList } from "src/features/miit-license";
import { hasPermission } from "src/features/role";
import { useSession } from "src/features/session";
import { useSearch } from "src/hook/search";

import { getMIITLicensesColumns } from "./miit-license.columns";
import { miitLicenseSearchItems } from "./miit-license.search";

type SearchValues = {
  createAt?: any;
  createAt_gt?: any;
  createAt_lt?: any;
} & ListMiitLicensesRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListMiitLicensesRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListMiitLicensesRequest.Sort.CREATE_AT_DESC,
};

const toQuery = (props: SearchValues): ListMiitLicensesRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf("minute").toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const MIITLicenseListPage: React.FC = () => {
  const navigate = useNavigate();
  const session = useSession();
  const [search, setSearch] = useSearch<SearchValues>();
  const [listMIITLicensesState, listMIITLicenses] = useMIITLicensesList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listMIITLicensesState.request || {};

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };

  const handleRefresh = () => listMIITLicenses(listMIITLicensesState.request);
  const miitLicenseColumns = getMIITLicensesColumns({ search });

  const handleAddNew = () => {
    navigate("/product-mgt/devices/miit-licenses/new");
  };

  const canCreate = hasPermission("/product-mgt/devices/miit-licenses/create", session.user.roles || []);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={miitLicenseSearchItems}
        onSearch={handleSearch}
        loading={listMIITLicensesState.loading}
      />
      <AdTable
        columns={miitLicenseColumns}
        title="工信部入网许可列表"
        loading={listMIITLicensesState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listMIITLicensesState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onAddNew={canCreate ? handleAddNew : undefined}
        pagination={{
          total: listMIITLicensesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default MIITLicenseListPage;
