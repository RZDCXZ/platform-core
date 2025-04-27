import { ListGearCheckInRecordsRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useGearCheckInList } from 'src/features/gear-checkin';
import { useSearch } from 'src/hook/search';

import { gearCheckInColumns } from './gear-checkin.column';
import { gearCheckInSearchItems } from './gear-checkin.search';

type SearchValues = {
  checkInAt?: any;
} & ListGearCheckInRecordsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListGearCheckInRecordsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListGearCheckInRecordsRequest.Sort.CHECK_IN_AT_DESC,
};
const toQuery = (props: SearchValues): ListGearCheckInRecordsRequest => {
  const { checkInAt, ...rest } = props;
  if (checkInAt && isArray(checkInAt) && checkInAt[0] && checkInAt[1]) {
    rest.checkInAt_gte = dayjs(checkInAt[0].toISOString()).startOf('minute').toISOString();
    rest.checkInAt_lte = dayjs(checkInAt[1].toISOString()).endOf('minute').toISOString();
  } else if (checkInAt === null) {
    rest.checkInAt_gt = undefined;
    rest.checkInAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const GearCheckInListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>();
  const [listGearCheckInState, listGearCheckIn] = useGearCheckInList(toQuery(search));

  const navigate = useNavigate();
  const { _limit: limit = 10, _offset: offset = 0 } = listGearCheckInState.request || {};

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listGearCheckIn(listGearCheckInState.request);

  const columns = gearCheckInColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={gearCheckInSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listGearCheckInState.loading}
      />
      <AdTable
        title="设备打卡记录"
        columns={columns}
        loading={listGearCheckInState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listGearCheckInState.result}
        onAddNew={() => {
          navigate('/pal/membership/gear-checkin/new');
        }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listGearCheckInState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default GearCheckInListPage;
