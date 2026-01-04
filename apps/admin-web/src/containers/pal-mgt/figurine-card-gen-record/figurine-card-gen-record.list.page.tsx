import { ListFigurineCardGenRecordRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";
import React from "react";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useFigurineCardGenRecordList } from "src/features/figurine-card-gen-record";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { pal } from "src/services";

import { downloadColoumns, getFigurineCardGenRecordColumns } from "./figurine-card-gen-record.column";
import { figurineCardGenRecordSearchItems } from "./figurine-card-gen-record.search";

interface State {
  downloadVisible: boolean;
  id: string;
  genAt: string;
  genTotal: number;
}
const initState: State = {
  downloadVisible: false,
  id: "",
  genAt: "",
  genTotal: 0,
};
const reducers = {
  openExport(state: State, { id, genAt, genTotal }: { id: string; genAt: string; genTotal: number }) {
    state.downloadVisible = true;
    state.id = id;
    state.genAt = genAt;
    state.genTotal = genTotal;
  },
  closeExport(state: State) {
    state.downloadVisible = false;
  },
};

type SearchValues = {
  createAt?: any;
  id?: string;
} & ListFigurineCardGenRecordRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = {
  _limit: 10,
  _offset: 0,
  _sort: ListFigurineCardGenRecordRequest.Sort.CREATE_AT_DESC,
};

const toQuery = (values: SearchValues): ListFigurineCardGenRecordRequest => {
  const { createAt, id, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf("minute").toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (id) {
    rest["id"] = [id];
  }

  return { ...defaultQuery, ...rest };
};

const FigurineCardGenRecordListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListFigurineCardGenRecordRequest.Sort.CREATE_AT_DESC });
  const [listFigurineState, listFigurines] = useFigurineCardGenRecordList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listFigurineState.request || {};
  const [{ downloadVisible, id, genAt, genTotal }, dispatch] = useSlice(reducers, initState);
  const handleSearch: SearchFormProps["onSearch"] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listFigurines(listFigurineState.request);
  const handleDownload = (id: string, createAt: string, total: number) => {
    dispatch.openExport({ id: id, genAt: createAt, genTotal: total });
  };
  const columns = getFigurineCardGenRecordColumns({ search, download: handleDownload });

  // 获取当前 figurine 的 id，用于 sheetName
  const currentFigurine = listFigurineState.result?.find((item) => item.id === id);
  const sheetName = currentFigurine?.id || "Sheet1"; // 默认值

  return (
    <>
      <SearchForm
        searchItems={figurineCardGenRecordSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listFigurineState.loading}
      />
      <AdTable
        loading={listFigurineState.loading}
        title="F卡生成记录"
        columns={columns}
        dataSource={listFigurineState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        scroll={{ x: "max-content" }}
        pagination={{
          total: listFigurineState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {downloadVisible && (
        <ExportModal
          api={pal.listFigurineCard}
          args={{ genRecordId: id }}
          columns={downloadColoumns}
          filename={`F卡批量生成-${dayjs(genAt).format("YYYY-MM-DD")}.xlsx`}
          options={{ sheetName: sheetName }}
          onClose={dispatch.closeExport}
          title="F卡导出"
          total={genTotal}
        />
      )}
    </>
  );
};

export default FigurineCardGenRecordListPage;
