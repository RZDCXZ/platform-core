import { ListDeviceMfrsRequest } from '@haivivi/pms-sdk-ts';
import { Button } from 'antd';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useDeviceMfrList } from 'src/features/device-mfr';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

import { getDeviceMfrColumns } from './device-mfr.column';
import { deviceMfrSearchItems } from './device-mfr.search';

type SearchValues = {} & ListDeviceMfrsRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDeviceMfrsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceMfrsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: SearchValues): ListDeviceMfrsRequest => {
  return { ...defaultQuery, ...values };
};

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

const DeviceMfrListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>();
  const [listDeviceMfrState, listDeviceMfrs] = useDeviceMfrList(toQuery(search));
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceMfrState.request || {};

  const DeviceMfrColumns = getDeviceMfrColumns;

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDeviceMfrs(listDeviceMfrState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={deviceMfrSearchItems}
        onSearch={handleSearch}
        loading={listDeviceMfrState.loading}
      />
      <AdTable
        columns={DeviceMfrColumns}
        extraTools={
          <Button
            loading={listDeviceMfrState.loading}
            type="primary"
            onClick={() => navigate(`/product-mgt/settings/manufacturers/new`, { replace: true })}
          >
            新建
          </Button>
        }
        title="制造商配置"
        loading={listDeviceMfrState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listDeviceMfrState.result}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        onRefresh={handleRefresh}
        pagination={{
          total: listDeviceMfrState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listDeviceMfrs}
          args={listDeviceMfrState.request}
          columns={DeviceMfrColumns}
          filename={`BubblePals设备制造商列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备制造商列表导出"
          total={listDeviceMfrState.total}
        />
      )}
    </>
  );
};

export default DeviceMfrListPage;
