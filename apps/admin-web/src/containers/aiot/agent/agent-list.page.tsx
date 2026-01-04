import { ListProjectAgentsRequest } from "@haivivi/aiot-sdk-ts";
import dayjs from "dayjs";
import { isArray } from "lodash";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useAgentsList } from "src/features/aiot-agent";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { aiot } from "src/services";

import { getAgentColumns, ListRequest, SearchValues } from "./agent.column";
import { agentSearchItems } from "./agent.search";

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
  _sort: ListProjectAgentsRequest.Sort.CREATE_AT_DESC,
  projectSearchCriteria: "",
};

const toQuery = (projectKey: string, props: SearchValues): ListProjectAgentsRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf("minute").toISOString();
    rest.createAt_lte = dayjs(props.createAt[1].toISOString()).endOf("minute").toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }

  return { ...defaultQuery, ...rest, projectSearchCriteria: `key:${projectKey}` };
};

const AgentListPage: React.FC = () => {
  const { key: projectKey } = useParams();

  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    _sort: ListProjectAgentsRequest.Sort.CREATE_AT_DESC,
    projectSearchCriteria: `key:${projectKey}`,
  });
  const [listAgentsState, listAgents] = useAgentsList(toQuery(projectKey, search));
  const { _limit: limit = 10, _offset: offset = 0 } = listAgentsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps["onSearch"] = (props) => {
    setSearch({ ...search, _offset: 0, ...props });
  };
  const handleRefresh = () => listAgents(listAgentsState.request);

  const handleOpenEditor = () => {
    nav(`/aiot/projects/${projectKey}/agents/new`);
  };

  const columns = getAgentColumns({ search, projectKey });

  return (
    <>
      <SearchForm
        searchItems={agentSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listAgentsState.loading}
      />
      <AdTable
        title="agent管理"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={listAgentsState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listAgentsState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listAgentsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={aiot.listProjectAgents}
          args={listAgentsState.request}
          columns={columns}
          filename={`BubblePal-Agents管理-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal Agents管理导出"
          total={listAgentsState.total}
        />
      )}
    </>
  );
};

export default AgentListPage;
