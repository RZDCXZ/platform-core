import { ListUsersRequest } from "@haivivi/auth-sdk-ts";
import dayjs from "dayjs";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { PAL_USER_SCOPES } from "src/config";
import { useUserList } from "src/features/admin-user";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { auth } from "src/services";

import { getUserColumns } from "./user.column";
import { userSearchItems } from "./user.search";

export type UserListSearchValues = ListUsersRequest;

type SearchFormProps = {
  onSearch: (values: UserListSearchValues) => void;
  initialValues?: UserListSearchValues;
};

const defaultQuery: UserListSearchValues = {
  _limit: 10,
  _offset: 0,
  _sort: ListUsersRequest.Sort.CREATE_AT_DESC,
  scope: PAL_USER_SCOPES.split(","),
};
const userColumns = getUserColumns();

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

const toQuery = (search: UserListSearchValues): ListUsersRequest => {
  let { registerRegion } = search;
  if (registerRegion && Array.isArray(registerRegion)) {
    registerRegion = registerRegion[registerRegion.length - 1];
  }
  return { ...defaultQuery, ...search, registerRegion };
};

const UserListPage: React.FC = () => {
  const [search, setSearch] = useSearch<UserListSearchValues>();
  const [state, dispatch] = useSlice(reducers, initState);
  const [listAuthUsersState, listAuthUsers] = useUserList(toQuery(search));

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };

  const handleRefresh = () => listAuthUsers(toQuery(search));

  const { _limit: limit = 10, _offset: offset = 0 } = listAuthUsersState.request || {};

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={userSearchItems}
        onSearch={handleSearch}
        loading={listAuthUsersState.loading}
      />
      <AdTable
        columns={userColumns}
        title="用户信息管理"
        loading={listAuthUsersState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listAuthUsersState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listAuthUsersState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {state.exportVisible && (
        <ExportModal
          api={auth.listUsers}
          args={toQuery(search)}
          columns={userColumns}
          filename={`BubblePal用户列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal用户列表导出"
          total={listAuthUsersState.total}
        />
      )}
    </>
  );
};

export default UserListPage;
