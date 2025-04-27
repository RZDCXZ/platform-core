import { ListDgcGenRecordsRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useDgcGenRecords } from 'src/features/dgc-gen-record';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { pal } from 'src/services';

import { downloadColoumns, GenRecordsColumns } from './dgc-gen-record.column';
import { genSearchItems } from './dgc-gen-record.search';

interface State {
  downloadVisible: boolean;

  genId: string;
  genAt: string;
  genTotal: number;
}

const initState: State = {
  downloadVisible: false,

  genId: '',
  genAt: '',
  genTotal: 0,
};

const reducers = {
  openExport(state: State, { genId, genAt, genTotal }: { genId: string; genAt: string; genTotal: number }) {
    state.downloadVisible = true;

    state.genId = genId;
    state.genAt = genAt;
    state.genTotal = genTotal;
  },
  closeExport(state: State) {
    state.downloadVisible = false;
  },
};

type SearchValues = { createAt?: any; createAt_gt?: any; createAt_lt?: any } & ListDgcGenRecordsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDgcGenRecordsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDgcGenRecordsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (props: SearchValues): ListDgcGenRecordsRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(props.createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  const query: ListDgcGenRecordsRequest = {
    ...defaultQuery,
    ...rest,
  };
  return query;
};

const DgcListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListDgcGenRecordsRequest.Sort.CREATE_AT_DESC });
  const [listDgcGenRecordsState, listDgcGenRecords] = useDgcGenRecords(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listDgcGenRecordsState.request || {};

  const [{ downloadVisible, genId, genAt, genTotal }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDgcGenRecords(listDgcGenRecordsState.request);

  const handleDownload = (id: string, createAt: string, total: number) => {
    dispatch.openExport({ genId: id, genAt: createAt, genTotal: total });
  };

  const columns = GenRecordsColumns({ search, download: handleDownload });

  return (
    <>
      <SearchForm
        searchItems={genSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listDgcGenRecordsState.loading}
      />
      <AdTable
        title="设备礼品卡生成记录"
        columns={columns}
        loading={listDgcGenRecordsState.loading}
        dataSource={listDgcGenRecordsState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        pagination={{
          total: listDgcGenRecordsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {downloadVisible && (
        <ExportModal
          api={pal.listDeviceGiftCards}
          args={{ genRecordId: genId }}
          columns={downloadColoumns}
          filename={`BubblePal设备礼品卡-${dayjs(genAt).format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备礼品卡导出"
          total={genTotal}
        />
      )}
    </>
  );
};

export default DgcListPage;
