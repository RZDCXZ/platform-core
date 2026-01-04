import { ListDeviceSellersRequest } from "@haivivi/pms-sdk-ts";
import { Button } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useDeviceSellerList } from "src/features/device-seller";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { getDeviceSellerColumns } from "./device-seller.column";
import { deviceSellerSearchItems } from "./device-seller.search";

type SearchValues = {} & ListDeviceSellersRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDeviceSellersRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceSellersRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: SearchValues): ListDeviceSellersRequest => {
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

const DeviceSellerListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>();
  const [listDeviceSellerState, listDeviceSeller] = useDeviceSellerList(toQuery(search));
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceSellerState.request || {};

  const deviceSellerColumns = getDeviceSellerColumns;

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDeviceSeller(listDeviceSellerState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={deviceSellerSearchItems}
        onSearch={handleSearch}
        loading={listDeviceSellerState.loading}
      />
      <AdTable
        columns={deviceSellerColumns}
        extraTools={
          <Button
            loading={listDeviceSellerState.loading}
            type="primary"
            onClick={() => navigate(`/product-mgt/settings/sellers/new`, { replace: true })}
          >
            新建
          </Button>
        }
        title="销售渠道配置"
        loading={listDeviceSellerState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listDeviceSellerState.result}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        onRefresh={handleRefresh}
        pagination={{
          total: listDeviceSellerState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listDeviceSellers}
          args={listDeviceSellerState.request}
          columns={deviceSellerColumns}
          filename={`BubblePals设备销售渠道列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备销售渠道列表导出"
          total={listDeviceSellerState.total}
        />
      )}
    </>
  );
};

export default DeviceSellerListPage;
