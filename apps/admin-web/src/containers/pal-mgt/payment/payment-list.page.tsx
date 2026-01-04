import { ListPaymentsRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { listExpanPayment, usePaymentsList } from "src/features/payment";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";

import { paymentColumns } from "./payment.column";
import { paymentSearchItems } from "./payment.search";

type SearchValues = {
  purchaseAt?: any;
  orderCreateAt?: any;
  subscriptionCreateAt?: any;
} & ListPaymentsRequest;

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

const defaultQuery: ListPaymentsRequest = { _limit: 10, _offset: 0, _sort: "-purchaseAt" as ListPaymentsRequest.Sort };
const toQuery = (props: SearchValues): ListPaymentsRequest => {
  const { purchaseAt, orderCreateAt, subscriptionCreateAt, ...rest } = props;
  if (purchaseAt && isArray(purchaseAt) && purchaseAt[0] && purchaseAt[1]) {
    rest.purchaseAt_gt = dayjs(purchaseAt[0].toISOString()).startOf("minute").toISOString();
    rest.purchaseAt_lte = dayjs(purchaseAt[1].toISOString()).endOf("minute").toISOString();
  } else if (purchaseAt === null) {
    rest.purchaseAt_gt = undefined;
    rest.purchaseAt_lte = undefined;
  }
  if (orderCreateAt && isArray(orderCreateAt) && orderCreateAt[0] && orderCreateAt[1]) {
    rest.orderCreateAt_gt = dayjs(orderCreateAt[0].toISOString()).startOf("minute").toISOString();
    rest.orderCreateAt_lte = dayjs(orderCreateAt[1].toISOString()).endOf("minute").toISOString();
  } else if (orderCreateAt === null) {
    rest.orderCreateAt_gt = undefined;
    rest.orderCreateAt_lte = undefined;
  }
  if (subscriptionCreateAt && isArray(subscriptionCreateAt) && subscriptionCreateAt[0] && subscriptionCreateAt[1]) {
    rest.subscriptionCreateAt_gt = dayjs(subscriptionCreateAt[0].toISOString()).startOf("minute").toISOString();
    rest.subscriptionCreateAt_lte = dayjs(subscriptionCreateAt[1].toISOString()).endOf("minute").toISOString();
  } else if (subscriptionCreateAt === null) {
    rest.subscriptionCreateAt_gt = undefined;
    rest.subscriptionCreateAt_lte = undefined;
  }
  return { ...defaultQuery, ...rest };
};

const PaymentListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: "-purchaseAt" as ListPaymentsRequest.Sort });
  const [listPaymentState, listPayment] = usePaymentsList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listPaymentState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listPayment(listPaymentState.request);

  const columns = paymentColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={paymentSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listPaymentState.loading}
      />
      <AdTable
        title="支付记录"
        columns={columns}
        loading={listPaymentState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listPaymentState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listPaymentState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanPayment}
          args={listPaymentState.request}
          columns={columns}
          filename={`BubblePal支付列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal支付列表导出"
          total={listPaymentState.total}
        />
      )}
    </>
  );
};

export default PaymentListPage;
