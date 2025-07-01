import { ListDeviceLogBackupsRequest } from '@haivivi/pal-sdk-ts';
import { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { isArray, isString } from 'lodash';
import { useRef } from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { MAX_TABLE_RECORDS } from 'src/config';
import { useDeviceLogBackupList } from 'src/features/device-log-backup';
import { useSearch } from 'src/hook/search';
import { hasKeysWithValues } from 'src/lib/lang/object';

import { getDeviceLogBackupColumns } from './device-log-backup.column';
import { deviceLogBackupSearchItems } from './device-log-backup.search';

type SearchValues = {
  createAt?: any;
  types?: string[];
} & ListDeviceLogBackupsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceLogBackupsRequest.Sort.CREATE_AT_DESC,
  _maxCountLimit: Number(MAX_TABLE_RECORDS),
};
const toQuery = (values: SearchValues): ListDeviceLogBackupsRequest => {
  const { createAt, types, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (types) {
    rest.type = isString(types) ? [types] : types;
  } else {
    rest.type = undefined;
  }
  return { ...defaultQuery, ...rest };
};
const DeviceLogBackupListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListDeviceLogBackupsRequest.Sort.CREATE_AT_DESC });
  const [listDeviceLogBackupState, listDeviceLogBackups] = useDeviceLogBackupList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceLogBackupState.request || {};
  const searchFormRef = useRef<FormInstance>(null);

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDeviceLogBackups(listDeviceLogBackupState.request);

  const deviceLogBackupColumns = getDeviceLogBackupColumns({
    search,
  });

  return (
    <>
      <SearchForm
        searchItems={deviceLogBackupSearchItems}
        initialValues={{
          ...search,
          types: search.types ? (isString(search.types) ? [search.types] : search.types) : [],
        }}
        onSearch={handleSearch}
        loading={listDeviceLogBackupState.loading}
        formRef={searchFormRef}
        searchDefaultExpand={hasKeysWithValues(search, [
          'source',
          'userIds',
          'virtualDeviceIds',
          'gearIds',
          'characterIds',
          'achievementIds',
          'achievementTypeIds',
          'achievementProgressIds',
        ])}
      />
      <AdTable
        loading={listDeviceLogBackupState.loading}
        title="日志存档"
        columns={deviceLogBackupColumns}
        dataSource={listDeviceLogBackupState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listDeviceLogBackupState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default DeviceLogBackupListPage;
