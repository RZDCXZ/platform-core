import { ListUserCheckInRecordsRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { useUserCheckInList } from "src/features/user-checkin";
import { useSearch } from "src/hook/search";

import { userCheckInColumns } from "./user-checkin.column";
import { userCheckInSearchItems } from "./user-checkin.search";

type SearchValues = {
  checkInAt?: any;
} & ListUserCheckInRecordsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListUserCheckInRecordsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListUserCheckInRecordsRequest.Sort.CHECK_IN_AT_DESC,
};
const toQuery = (props: SearchValues): ListUserCheckInRecordsRequest => {
  const { checkInAt, ...rest } = props;
  if (checkInAt && isArray(checkInAt) && checkInAt[0] && checkInAt[1]) {
    rest.checkInAt_gte = dayjs(checkInAt[0].toISOString()).startOf("minute").toISOString();
    rest.checkInAt_lte = dayjs(checkInAt[1].toISOString()).endOf("minute").toISOString();
  } else if (checkInAt === null) {
    rest.checkInAt_gt = undefined;
    rest.checkInAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const UserCheckInListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>();
  const [listUserCheckInState, listUserCheckIn] = useUserCheckInList(toQuery(search));

  const navigate = useNavigate();
  const { _limit: limit = 10, _offset: offset = 0 } = listUserCheckInState.request || {};

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listUserCheckIn(listUserCheckInState.request);

  const columns = userCheckInColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={userCheckInSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listUserCheckInState.loading}
      />
      <AdTable
        title="用户打卡记录"
        columns={columns}
        loading={listUserCheckInState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listUserCheckInState.result}
        onAddNew={() => {
          navigate("/pal/membership/user-checkin/new");
        }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listUserCheckInState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default UserCheckInListPage;
