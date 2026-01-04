import { ListDevicesRequest, StockTxn } from "@haivivi/pms-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useStockList } from "src/features/stock";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { getStockColumns } from "./stock.column";
import StockDrawer from "./stock.drawer";
import StockEditDrawer from "./stock.edit.drawer";
import StockImporter from "./stock.importer";
import { stockSearchItems } from "./stock.search";
import { StockOpenDrawerParams } from "./type";

enum AdditionalSort {
  STOCK_STATE = "stockState",
  STOCK_STATE_DESC = "-stockState",
}
export type StockSearchValues = {
  lastStockUpdateAt?: any;
  _sort?: ListDevicesRequest.Sort | AdditionalSort;
} & ListDevicesRequest;

type SearchFormProps = {
  onSearch: (values: StockSearchValues) => void;
  initialValues?: StockSearchValues;
};

type State = {
  detailDrawerVisible: boolean;
  exportVisible: boolean;
  detail?: StockTxn;
  drawerVisible: boolean;
  updateDeviceId: string;
  updateActionType: StockOpenDrawerParams["type"];
  importVisible: boolean;
};

const initState: State = {
  detailDrawerVisible: false,
  exportVisible: false,
  drawerVisible: false,
  updateDeviceId: undefined,
  updateActionType: undefined,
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
  openDrawer(state: State, { id, type }: StockOpenDrawerParams) {
    state.drawerVisible = true;
    state.updateDeviceId = id;
    state.updateActionType = type;
  },
  closeDrawer(state: State) {
    state.drawerVisible = false;
    state.updateDeviceId = undefined;
    state.updateActionType = undefined;
  },
  openImport(state: State) {
    state.importVisible = true;
  },
  closeImport(state: State) {
    state.importVisible = false;
  },
};

const defaultQuery: StockSearchValues = { _limit: 10, _offset: 0, _sort: ListDevicesRequest.Sort.CREATE_AT_DESC };

const toQuery = (values: StockSearchValues): ListDevicesRequest => {
  const { lastStockUpdateAt, ...rest } = values;
  if (lastStockUpdateAt && isArray(lastStockUpdateAt) && lastStockUpdateAt[0] && lastStockUpdateAt[1]) {
    rest["stockState.updateAt_gt"] = dayjs(lastStockUpdateAt[0].toISOString()).startOf("minute").toISOString();
    rest["stockState.updateAt_lt"] = dayjs(lastStockUpdateAt[1].toISOString()).endOf("minute").toISOString();
  } else if (lastStockUpdateAt === null) {
    rest["stockState.updateAt_gt"] = undefined;
    rest["stockState.updateAt_lt"] = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const StockListPage: React.FC = () => {
  const [search, setSearch] = useSearch<StockSearchValues>({ _sort: ListDevicesRequest.Sort.CREATE_AT_DESC });
  const [listStocksState, listStocks] = useStockList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listStocksState.request || {};
  const [
    { detail, exportVisible, detailDrawerVisible, drawerVisible, updateDeviceId, updateActionType, importVisible },
    dispatch,
  ] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const showDetails = (detail) => dispatch.openDetailDrawer(detail);

  const handleRefresh = () => listStocks(listStocksState.request);

  // const inboundOperation = async (deviceId) => {
  //   await pms.inboundDevice({ deviceId });
  //   message.success('入库操作成功');
  //   if (offset === 0) {
  //     handleRefresh();
  //   } else {
  //     handleSearch(defaultQuery);
  //   }
  // };

  const stockColumns = getStockColumns({
    onShow: dispatch.openDrawer,
    // onSubmit: inboundOperation,
    onShowDetails: showDetails,
    search,
  });

  return (
    <>
      <SearchForm
        searchItems={stockSearchItems}
        onSearch={handleSearch}
        initialValues={search}
        loading={listStocksState.loading}
      />
      <AdTable
        loading={listStocksState.loading}
        title="库存管理"
        columns={stockColumns}
        dataSource={listStocksState.result}
        scroll={{ x: "max-content" }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        onUpload={dispatch.openImport}
        pagination={{
          total: listStocksState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {detailDrawerVisible && <StockDrawer onClose={dispatch.closeDetailDrawer} detail={detail} />}
      {exportVisible && (
        <ExportModal
          api={pms.listDevices}
          args={listStocksState.request}
          columns={stockColumns}
          filename={`BubblePal库存-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal库存导出"
          total={listStocksState.total}
        />
      )}
      {drawerVisible && (
        <StockEditDrawer
          deviceId={updateDeviceId}
          actionType={updateActionType}
          onClose={dispatch.closeDrawer}
          onSubmit={() => {
            dispatch.closeDrawer();
            if (offset === 0) {
              handleRefresh();
            } else {
              handleSearch(defaultQuery);
            }
          }}
        />
      )}
      {importVisible && <StockImporter onClose={dispatch.closeImport} />}
    </>
  );
};

export default StockListPage;
