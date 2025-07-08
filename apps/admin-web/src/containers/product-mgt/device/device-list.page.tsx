import { Device, ListDevicesRequest } from '@haivivi/pms-sdk-ts';
import { Button, Space } from 'antd';
import { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { isArray, last } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { ImportModal } from 'src/components/xlsx-import-modal';
import { deviceApiErrorMap, useDevicesList } from 'src/features/pms-device';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, passPmsApiErrors, pms } from 'src/services';

import { getDevicesColumns } from './device.column';
import { deviceSearchItems } from './device.search';
import { UpdateDeviceProvistionModal } from './provision-device.modal';

type SearchValues = {
  activateAt?: any;
  activateAt_gt?: any;
  activateAt_lt?: any;
} & ListDevicesRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDevicesRequest = { _limit: 10, _offset: 0, _sort: ListDevicesRequest.Sort.CREATE_AT_DESC };

type State = {
  importVisible: boolean;
  exportVisible: boolean;
  updateDeviceProvistionVisible: boolean;
  editDevice?: Device;
};

const initState: State = {
  importVisible: false,
  exportVisible: false,
  updateDeviceProvistionVisible: false,
};

const reducers = {
  openImport(state: State) {
    state.importVisible = true;
  },
  openUpdateDeviceProvistion(state: State) {
    state.updateDeviceProvistionVisible = true;
  },
  closeImport(state: State) {
    state.importVisible = false;
  },
  closeUpdateDeviceProvistion(state: State) {
    state.updateDeviceProvistionVisible = false;
  },
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

const toQuery = (props: SearchValues): ListDevicesRequest => {
  const { activateAt, activateCity, imei, ...rest } = props;
  if (activateAt && isArray(activateAt) && activateAt[0] && activateAt[1]) {
    rest.activateAt_gt = dayjs(props.activateAt[0].toISOString()).startOf('minute').toISOString();
    rest.activateAt_lt = dayjs(props.activateAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.activateAt === null) {
    rest.activateAt_gt = undefined;
    rest.activateAt_lt = undefined;
  }

  let finalCity = undefined;
  if (activateCity && isArray(activateCity)) {
    finalCity = last(activateCity).toString();
  } else if (activateCity && !isArray(activateCity)) {
    finalCity = activateCity.toString();
  }

  let finalImei = undefined;
  if (imei) {
    finalImei = isArray(imei) ? imei : [imei];
  }
  console.log('imei', finalImei);

  return { ...defaultQuery, ...rest, activateCity: finalCity, imei: finalImei };
};

const DeviceListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>();
  const [listDevicesState, listDevices] = useDevicesList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listDevicesState.request || {};
  const [{ exportVisible, importVisible, updateDeviceProvistionVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDevices(listDevicesState.request);
  const devicesColumns = getDevicesColumns();

  const upload = async (doc: Device) =>
    pms
      .updateDevice({
        deviceIdOrSN: doc.id,
        body: { sku: doc.sku },
      })
      .catch((err: AxiosError<ApiError>) => {
        throw passPmsApiErrors(err.response.data, deviceApiErrorMap);
      });

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={deviceSearchItems}
        onSearch={handleSearch}
        loading={listDevicesState.loading}
      />
      <AdTable
        columns={devicesColumns}
        title="设备管理"
        loading={listDevicesState.loading}
        extraTools={
          <Space size={12}>
            <Button type="primary" onClick={() => dispatch.openImport()}>
              导入
            </Button>
            <Button type="primary" onClick={() => dispatch.openUpdateDeviceProvistion()}>
              生产商获取设备
            </Button>
          </Space>
        }
        scroll={{ x: 'max-content' }}
        dataSource={listDevicesState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listDevicesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listDevices}
          args={listDevicesState.request}
          columns={devicesColumns}
          filename={`BubblePal设备列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备列表导出"
          total={listDevicesState.total}
        />
      )}
      {importVisible && (
        <ImportModal
          api={upload}
          isSupportConcurrency
          concurrentNumber={5}
          columns={devicesColumns}
          template="设备信息导入表格模版.xlsx"
          onClose={dispatch.closeImport}
          onFinish={handleRefresh}
          title="设备导入"
        />
      )}
      {updateDeviceProvistionVisible && (
        <UpdateDeviceProvistionModal
          onClose={dispatch.closeUpdateDeviceProvistion}
          onFinish={handleRefresh}
          title="生产商获取设备"
        />
      )}
    </>
  );
};

export default DeviceListPage;
