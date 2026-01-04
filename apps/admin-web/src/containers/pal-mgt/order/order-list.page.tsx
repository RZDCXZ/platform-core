import { ListOrdersRequest } from "@haivivi/pal-sdk-ts";
import { Button } from "antd";
import dayjs from "dayjs";
import { isArray } from "lodash";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { listExpanOrders, useOrdersList } from "src/features/order";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";

import { orderColumns } from "./order.column";
import OrderDrawer from "./order.drawer";
import { orderSearchItems } from "./order.search";

type SearchValues = {
  purchaseAt?: any;
  createAt?: any;
} & ListOrdersRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

interface State {
  exportVisible: boolean;
  isShowDrawer: boolean;
}

const initState: State = {
  exportVisible: false,
  isShowDrawer: false,
};

const reducers = {
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
  setShowDrawer(state: State, isShowDrawer: boolean) {
    state.isShowDrawer = isShowDrawer;
  },
};

const defaultQuery: ListOrdersRequest = { _limit: 10, _offset: 0, _sort: ListOrdersRequest.Sort.CREATE_AT_DESC };
const toQuery = (props: SearchValues): ListOrdersRequest => {
  const { purchaseAt, createAt, ...rest } = props;
  if (purchaseAt && isArray(purchaseAt) && purchaseAt[0] && purchaseAt[1]) {
    rest.purchaseAt_gt = dayjs(purchaseAt[0].toISOString()).startOf("minute").toISOString();
    rest.purchaseAt_lte = dayjs(purchaseAt[1].toISOString()).endOf("minute").toISOString();
  } else if (purchaseAt === null) {
    rest.purchaseAt_gt = undefined;
    rest.purchaseAt_lte = undefined;
  }
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lte = dayjs(createAt[1].toISOString()).endOf("minute").toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const OrderListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListOrdersRequest.Sort.CREATE_AT_DESC });
  const [listOrderState, listOrder] = useOrdersList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listOrderState.request || {};
  const [{ exportVisible, isShowDrawer }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listOrder(listOrderState.request);
  const handleDrawerOpen = () => {
    dispatch.setShowDrawer(true);
  };
  const handleDrawerClose = () => {
    dispatch.setShowDrawer(false);
  };
  const columns = orderColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={orderSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listOrderState.loading}
      />
      <AdTable
        title="一次性订单"
        columns={columns}
        extraTools={
          <Button type="primary" onClick={handleDrawerOpen}>
            新建
          </Button>
        }
        loading={listOrderState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listOrderState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listOrderState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanOrders}
          args={listOrderState.request}
          columns={columns}
          filename={`BubblePal订单列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal订单导出"
          total={listOrderState.total}
        />
      )}
      {isShowDrawer && <OrderDrawer handleClose={handleDrawerClose} onRefresh={handleRefresh} />}
    </>
  );
};

export default OrderListPage;
