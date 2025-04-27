import { ListStockTxnRequest, StockTxn } from '@haivivi/pms-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useStockTxnList } from 'src/features/stock-txn';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { listExpanStockTxns } from 'src/services';

import { getStockTxnColumns } from './stock-txn.column';
import StockTxnExceptionsorDrawer from './stock-txn.exceptions.drawer';
import { stockTxnSearchItems } from './stock-txn.search';

export type StockTxnSearchValues = {
  createAt?: any;
} & ListStockTxnRequest;
type SearchFormProps = {
  onSearch: (values: StockTxnSearchValues) => void;
  initialValues?: StockTxnSearchValues;
};

const defaultQuery: ListStockTxnRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListStockTxnRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: StockTxnSearchValues): ListStockTxnRequest => {
  const { createAt, completeAt, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (completeAt && isArray(completeAt) && completeAt[0] && completeAt[1]) {
    rest.completeAt_gt = dayjs(completeAt[0].toISOString()).startOf('minute').toISOString();
    rest.completeAt_lt = dayjs(completeAt[1].toISOString()).endOf('minute').toISOString();
  } else if (completeAt === null) {
    rest.completeAt_gt = undefined;
    rest.completeAt_lt = undefined;
  }
  return { ...defaultQuery, ...rest };
};

type State = {
  exportVisible: boolean;
  drawVisible: boolean;
  viewStockTxn?: StockTxn;
};

const initState: State = {
  exportVisible: false,
  drawVisible: false,
};

const reducers = {
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
  openDraw(state: State, stockTxn?: StockTxn) {
    state.drawVisible = true;
    state.viewStockTxn = stockTxn;
  },
  closeDraw(state: State) {
    state.viewStockTxn = undefined;
    state.drawVisible = false;
  },
};

const StockTxnListPage: React.FC = () => {
  const [search, setSearch] = useSearch<StockTxnSearchValues>({ _sort: ListStockTxnRequest.Sort.CREATE_AT_DESC });
  const [listStockTxnState, listStockTxn] = useStockTxnList(toQuery(search));
  const [{ drawVisible, exportVisible, viewStockTxn }, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listStockTxnState.request || {};

  const stockTxnColumns = getStockTxnColumns({ onShowExceptions: (stockTxn) => dispatch.openDraw(stockTxn), search });

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listStockTxn(listStockTxnState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={stockTxnSearchItems}
        onSearch={handleSearch}
        loading={listStockTxnState.loading}
      />
      <AdTable
        columns={stockTxnColumns}
        title="出入库记录"
        loading={listStockTxnState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listStockTxnState.result}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        onRefresh={handleRefresh}
        pagination={{
          total: listStockTxnState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanStockTxns}
          args={listStockTxnState.request}
          columns={stockTxnColumns}
          filename={`BubblePal出入库记录-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal出入库记录列表导出"
          total={listStockTxnState.total}
        />
      )}
      {drawVisible && <StockTxnExceptionsorDrawer stockTxn={viewStockTxn} onClose={dispatch.closeDraw} />}
    </>
  );
};

export default StockTxnListPage;
