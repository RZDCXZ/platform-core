import { ListProjectGearsRequest } from "@haivivi/aiot-sdk-ts";
import dayjs from "dayjs";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useGearsList } from "src/features/aiot-gear";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { aiot } from "src/services";

import { getGearColumns, ListRequest, SearchValues } from "./gear.column";
import { gearSearchItems } from "./gear.search";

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

const defaultQuery: ListRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListProjectGearsRequest.Sort.CREATE_AT_DESC,
  projectSearchCriteria: "",
};

const toQuery = (projectKey: string, props: SearchValues): ListProjectGearsRequest => {
  return {
    ...defaultQuery,
    ...props,
    projectSearchCriteria: `key:${projectKey}`,
  };
};

const GearListPage: React.FC = () => {
  const { key: projectKey } = useParams();
  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    _sort: ListProjectGearsRequest.Sort.CREATE_AT_DESC,
    projectSearchCriteria: `key:${projectKey}`,
  });
  const [listGearsState, listGears] = useGearsList(toQuery(projectKey, search));
  const { _limit: limit = 10, _offset: offset = 0 } = listGearsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (props) => {
    setSearch({ ...search, _offset: 0, ...props });
  };
  const handleRefresh = () => listGears(listGearsState.request);

  const handleOpenEditor = () => {
    nav(`/aiot/projects/${projectKey}/gears/new`);
  };

  const columns = getGearColumns({ search, projectKey });

  return (
    <>
      <SearchForm
        searchItems={gearSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listGearsState.loading}
      />
      <AdTable
        title="设备管理"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={listGearsState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listGearsState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listGearsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={aiot.listProjectGears}
          args={listGearsState.request}
          columns={columns}
          filename={`BubblePal设备管理-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal设备管理导出"
          total={listGearsState.total}
        />
      )}
    </>
  );
};

export default GearListPage;
