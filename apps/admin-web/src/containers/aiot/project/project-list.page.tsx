import { ListProjectsRequest } from '@haivivi/aiot-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { useProjectsList } from 'src/features/aiot-project';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { listExpanProjects } from 'src/services';

import { getProjectColumns, projectExportColumns, SearchValues } from './project.column';
import { projectSearchItems } from './project.search';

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

const defaultQuery: ListProjectsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListProjectsRequest.Sort.CREATE_AT_DESC,
};

const toQuery = (props: SearchValues): ListProjectsRequest => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const ProjectListPage: React.FC = () => {
  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListProjectsRequest>({ _sort: ListProjectsRequest.Sort.CREATE_AT_DESC });
  const [listProjectsState, listProjects] = useProjectsList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listProjectsState.request || {};
  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, _offset: 0, ...props });
  };
  const handleRefresh = () => listProjects(listProjectsState.request);

  const handleOpenEditor = () => {
    nav('/aiot/projects/new');
  };

  const columns = getProjectColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={projectSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listProjectsState.loading}
      />
      <AdTable
        title="项目列表"
        columns={columns}
        onAddNew={handleOpenEditor}
        loading={listProjectsState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listProjectsState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listProjectsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanProjects}
          args={listProjectsState.request}
          columns={projectExportColumns}
          filename={`BubblePal项目列表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title="BubblePal项目列表导出"
          total={listProjectsState.total}
        />
      )}
    </>
  );
};

export default ProjectListPage;
