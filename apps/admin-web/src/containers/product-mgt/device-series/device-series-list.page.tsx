import { ListDeviceSeriesRequest } from "@haivivi/pms-sdk-ts";
import { Button } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useDeviceSeriesList } from "src/features/device-series";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { getDeviceSeriesColumns } from "./device-series.column";
import { deviceSeriesSearchItems } from "./device-series.search";

type SearchValues = {} & ListDeviceSeriesRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDeviceSeriesRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceSeriesRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: SearchValues): ListDeviceSeriesRequest => {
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

const DeviceSeriesListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>();
  const [listDeviceSeriesState, listDeviceSeries] = useDeviceSeriesList(toQuery(search));
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceSeriesState.request || {};

  const deviceSeriesColumns = getDeviceSeriesColumns;

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };

  const handleRefresh = () => listDeviceSeries(listDeviceSeriesState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={deviceSeriesSearchItems}
        onSearch={handleSearch}
        loading={listDeviceSeriesState.loading}
      />

      <AdTable
        columns={deviceSeriesColumns}
        extraTools={
          <Button
            loading={listDeviceSeriesState.loading}
            type="primary"
            onClick={() => navigate(`/product-mgt/settings/series/new`, { replace: true })}
          >
            新建
          </Button>
        }
        title="系列模型配置"
        loading={listDeviceSeriesState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listDeviceSeriesState.result}
        onChange={handleSearch}
        onExport={dispatch.openExport}
        onRefresh={handleRefresh}
        pagination={{
          total: listDeviceSeriesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={pms.listDeviceSeries}
          args={listDeviceSeriesState.request}
          columns={deviceSeriesColumns}
          filename={`BubblePals设备系列模型列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备系列模型列表导出"
          total={listDeviceSeriesState.total}
        />
      )}
    </>
  );
};

export default DeviceSeriesListPage;
