import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ListDeviceQuery, listDevices, PushDevice } from 'src/features/push/device';
import { useSearch } from 'src/hook/search';

import { getDevicesColumns, ListRequest, SearchValues } from './device.column';
import { pushDeviceSearchItems } from './device.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: '-createAt',
};

const toQuery = (props: SearchValues): ListDeviceQuery => {
  const { createdAt, updatedAt, isDeleted, ...rest } = props;

  if (createdAt && isArray(createdAt) && createdAt[0] && createdAt[1]) {
    rest.createAt_gt = dayjs(props.createdAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createdAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createdAt === null) {
    rest.createAt_gte = undefined;
    rest.createAt_lte = undefined;
  }

  return {
    ...defaultQuery,
    ...rest,
    ...(isDeleted === true && { onlyDeleted: true }),
    ...(isDeleted === undefined && { withDeleted: true }),
  };
};

const DeviceListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<ListRequest>({
    sort: '-createAt',
  });
  const [data, setData] = React.useState<PushDevice[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);

  const getDevices = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listDevices(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getDevices();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };
  const handleOpenEditor = () => {
    nav(`/push/devices/new`);
  };
  const columns = getDevicesColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={pushDeviceSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={loading}
      />
      <AdTable
        title="用户设备管理"
        columns={columns}
        loading={loading}
        onAddNew={handleOpenEditor}
        scroll={{ x: 'max-content' }}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as '-createAt' | 'createAt' | 'updateAt' | '-updateAt',
          });
        }}
        onRefresh={getDevices}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default DeviceListPage;
