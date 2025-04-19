import { ListDeviceGiftCardsRequest } from '@haivivi/pal-sdk-ts';
import { MenuProps } from 'antd';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useDeviceGiftCardsList } from 'src/features/device-gift-card';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { pal } from 'src/services';

import { deviceGiftCardColumns } from './device-gift-card.column';
import { deviceGiftCardSearchItems } from './device-gift-card.search';

type SearchValues = ListDeviceGiftCardsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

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

const defaultQuery: ListDeviceGiftCardsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceGiftCardsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: SearchValues): ListDeviceGiftCardsRequest => {
  return { ...defaultQuery, ...values };
};

const DeviceGiftCardsListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListDeviceGiftCardsRequest.Sort.CREATE_AT_DESC });
  const [listDeviceGiftCardsState, listDeviceGiftCards] = useDeviceGiftCardsList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceGiftCardsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDeviceGiftCards(listDeviceGiftCardsState.request);

  const newItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            nav('/pal/gtm/device-gift-cards/new');
          }}
        >
          单条创建
        </a>
      ),
    },
    {
      key: '2',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            nav('/pal/gtm/dgc-gen-records/new');
          }}
        >
          批量创建
        </a>
      ),
    },
  ];

  const columns = deviceGiftCardColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={deviceGiftCardSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listDeviceGiftCardsState.loading}
      />
      <AdTable
        title="设备礼品卡管理"
        columns={columns}
        customAddItems={newItems}
        loading={listDeviceGiftCardsState.loading}
        dataSource={listDeviceGiftCardsState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        scroll={{ x: 'max-content' }}
        pagination={{
          total: listDeviceGiftCardsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pal.listDeviceGiftCards}
          args={listDeviceGiftCardsState.request}
          columns={columns}
          filename={`BubblePal设备礼品卡-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备礼品卡列表导出"
          total={listDeviceGiftCardsState.total}
        />
      )}
    </>
  );
};

export default DeviceGiftCardsListPage;
