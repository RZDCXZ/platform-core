import { ListDeviceGenRecordsRequest } from "@haivivi/pms-sdk-ts";
import { Button } from "antd";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useDeviceGenRecords } from "src/features/device-gen-record/crud";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pms } from "src/services";

import { downloadColoumns, getDeviceGenRecordsColumns } from "./device-gen-record.column";
import { genRecordSearchItems } from "./device-gen-record.search";

export type GenRecordListSearchValues = {} & ListDeviceGenRecordsRequest;
type SearchFormProps = {
  onSearch: (values: GenRecordListSearchValues) => void;
  initialValues?: GenRecordListSearchValues;
};

const defaultQuery: ListDeviceGenRecordsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListDeviceGenRecordsRequest.Sort.CREATE_AT_DESC,
};

type State = {
  downloadVisible: boolean;

  genId: string;
  genAt: string;
  genTotal: number;
};

const initState: State = {
  downloadVisible: false,

  genId: "",
  genAt: "",
  genTotal: 0,
};

const reducers = {
  openExport(state: State, { genId, genAt, genTotal }: { genId: string; genAt: string; genTotal: number }) {
    state.downloadVisible = true;

    state.genId = genId;
    state.genAt = genAt;
    state.genTotal = genTotal;
  },
  closeExport(state: State) {
    state.downloadVisible = false;
  },
};

const toQuery = (values: GenRecordListSearchValues): ListDeviceGenRecordsRequest => {
  return { ...defaultQuery, ...values };
};

const DeviceGenRecordPage = () => {
  const [search, setSearch] = useSearch<ListDeviceGenRecordsRequest>({
    _sort: ListDeviceGenRecordsRequest.Sort.CREATE_AT_DESC,
  });
  const navigate = useNavigate();

  const [{ result: records = [], loading, total, request = {} }, listDeviceGenRecords] = useDeviceGenRecords(
    toQuery(search)
  );

  const { _limit: limit = 10, _offset: offset = 0 } = request;

  const [{ downloadVisible, genId, genAt, genTotal }, dispatch] = useSlice(reducers, initState);

  const handleRefresh = () => listDeviceGenRecords(request);

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };

  const handleDownload = (id: string, createAt: string, total: number) => {
    dispatch.openExport({ genId: id, genAt: createAt, genTotal: total });
  };

  const columns = getDeviceGenRecordsColumns({ download: handleDownload, search });

  return (
    <>
      <SearchForm initialValues={search} searchItems={genRecordSearchItems} onSearch={handleSearch} loading={loading} />

      <AdTable
        columns={columns}
        title="设备生成记录"
        loading={loading}
        extraTools={
          <Button
            loading={loading}
            type="primary"
            onClick={() => {
              navigate(`/product-mgt/devices/gen-record/new`, { replace: true });
            }}
          >
            批量生成设备信息
          </Button>
        }
        onRefresh={handleRefresh}
        showColumnsFilter={false}
        scroll={{ x: "max-content" }}
        dataSource={records}
        onChange={handleSearch}
        pagination={{
          total: total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />

      {downloadVisible && (
        <ExportModal
          api={pms.listDevices}
          args={{ genRecordId: genId }}
          columns={downloadColoumns}
          filename={`BubblePal设备列表-${dayjs(genAt).format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备导出"
          total={genTotal}
        />
      )}
    </>
  );
};

export default DeviceGenRecordPage;
