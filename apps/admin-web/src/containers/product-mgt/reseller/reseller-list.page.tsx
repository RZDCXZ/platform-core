import { CreateResellerDto, ListResellerRequest, StockTxn } from '@haivivi/pms-sdk-ts';
import { AxiosError } from 'axios';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { ImportModal } from 'src/components/xlsx-import-modal';
import { resellerApiErrorMap, useResellerList } from 'src/features/reseller';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, passPmsApiErrors, pms } from 'src/services';

import ResellerAddDrawer from './reseller-add.drawer';
import { exportColumns, getResellerColumns, importColumns } from './reseller.column';
import ResellerDrawer from './reseller.drawer';
import { resellerSearchFormItem } from './reseller.search';

type SearchValues = ListResellerRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

interface State {
  detailDrawerVisible: boolean;
  addNewDrawerVisible: boolean;
  exportVisible: boolean;
  detail?: StockTxn;
  importVisible: boolean;
}

const initState: State = {
  detailDrawerVisible: false,
  exportVisible: false,
  addNewDrawerVisible: false,
  importVisible: false,
};

const reducers = {
  openDetailDrawer(state: State, detail?: StockTxn) {
    state.detailDrawerVisible = true;
    state.detail = detail;
  },
  closeDetailDrawer(state: State) {
    state.detailDrawerVisible = false;
    state.detail = undefined;
  },
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
  openAddNewDrawer(state: State) {
    state.addNewDrawerVisible = true;
  },
  closeAddNewDrawer(state: State) {
    state.addNewDrawerVisible = false;
  },
  openImport(state: State) {
    state.importVisible = true;
  },
  closeImport(state: State) {
    state.importVisible = false;
  },
};

const defaultQuery: ListResellerRequest = { _limit: 10, _offset: 0, _sort: ListResellerRequest.Sort.CREATE_AT_DESC };
const toQuery = (props: SearchValues): ListResellerRequest => {
  const { lastOutboundAt, ...rest } = props;
  if (lastOutboundAt && isArray(lastOutboundAt) && lastOutboundAt[0] && lastOutboundAt[1]) {
    rest.lastOutboundAt_gt = dayjs(lastOutboundAt[0].toISOString()).startOf('minute').toISOString();
    rest.lastOutboundAt_lt = dayjs(lastOutboundAt[1].toISOString()).endOf('minute').toISOString();
  } else if (lastOutboundAt === null) {
    rest.lastOutboundAt_gt = undefined;
    rest.lastOutboundAt_lt = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const ResellerListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListResellerRequest.Sort.CREATE_AT_DESC });
  const [listResellersState, listResellers] = useResellerList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listResellersState.request || {};
  const [{ detailDrawerVisible, exportVisible, detail, addNewDrawerVisible, importVisible }, dispatch] = useSlice(
    reducers,
    initState
  );

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listResellers(listResellersState.request);

  const showDetails = (detail) => dispatch.openDetailDrawer(detail);
  const handleSubmit = () => {
    dispatch.closeAddNewDrawer();
    handleSearch(defaultQuery);
  };
  const columns = getResellerColumns({ onShow: showDetails, search });

  const upload = (doc: CreateResellerDto) =>
    pms
      .upsertReseller({
        body: { name: doc.name, bu: doc.bu, description: doc.description },
      })
      .catch((err: AxiosError<ApiError>) => {
        throw passPmsApiErrors(err.response.data, resellerApiErrorMap);
      });

  return (
    <>
      <SearchForm
        searchItems={resellerSearchFormItem}
        initialValues={search}
        onSearch={handleSearch}
        loading={listResellersState.loading}
      />
      <AdTable
        columns={columns}
        title="经销商管理"
        loading={listResellersState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listResellersState.result}
        onAddNew={dispatch.openAddNewDrawer}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        onUpload={dispatch.openImport}
        pagination={{
          total: listResellersState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listReseller}
          args={listResellersState.request}
          columns={exportColumns}
          filename={`BubblePal经销商列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal经销商导出"
          total={listResellersState.total}
        />
      )}
      {detailDrawerVisible && <ResellerDrawer onClose={dispatch.closeDetailDrawer} detail={detail} />}
      {addNewDrawerVisible && (
        <ResellerAddDrawer onClose={dispatch.closeAddNewDrawer} onSubmit={handleSubmit} onSuccess={handleRefresh} />
      )}
      {importVisible && (
        <ImportModal
          api={upload}
          isSupportConcurrency
          concurrentNumber={5}
          columns={importColumns}
          template="经销商信息导入表格模版.xlsx"
          onClose={dispatch.closeImport}
          onFinish={handleRefresh}
          title="经销商信息导入"
        />
      )}
    </>
  );
};

export default ResellerListPage;
