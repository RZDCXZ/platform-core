import { ListVirtualDevicesRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import React from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useVirtualDevicesList } from 'src/features/pal-virtual-device';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { listExpanVirtualDevices } from 'src/services';

import { virtualDeviceColumns } from './virtual-device.column';
import { virtualDeviceSearchItems } from './virtual-device.search';

interface State {
  exportVisible: boolean;
}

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

const defaultQuery: ListVirtualDevicesRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListVirtualDevicesRequest.Sort.CREATE_AT_DESC,
};

const toQuery = (values: ListVirtualDevicesRequest): ListVirtualDevicesRequest => {
  return { ...defaultQuery, ...values };
};

const VirtualDeviceListPage: React.FC = () => {
  const [search, setSearch] = useSearch<ListVirtualDevicesRequest>();
  const [listVirtualDevicesState, listVirtualDevices] = useVirtualDevicesList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listVirtualDevicesState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch = (props) => {
    setSearch({ ...search, _offset: 0, ...props });
  };
  const handleRefresh = () => listVirtualDevices(listVirtualDevicesState.request);

  return (
    <>
      <SearchForm
        searchItems={virtualDeviceSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listVirtualDevicesState.loading}
      />
      <AdTable
        title="虚拟设备"
        columns={virtualDeviceColumns}
        loading={listVirtualDevicesState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listVirtualDevicesState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listVirtualDevicesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanVirtualDevices}
          args={listVirtualDevicesState.request}
          columns={virtualDeviceColumns}
          filename={`BubblePal虚拟设备列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal虚拟设备列表导出"
          total={listVirtualDevicesState.total}
        />
      )}
    </>
  );
};

export default VirtualDeviceListPage;
