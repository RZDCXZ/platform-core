import { ListMaterialsRequest, UpsertMaterialDto } from '@haivivi/pms-sdk-ts';
import { Button, Flex } from 'antd';
import { AxiosError } from 'axios';
import dayjs from 'dayjs';
import React from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ExportModal } from 'src/components/xlsx-export-modal';
import { ImportModal } from 'src/components/xlsx-import-modal';
import { materialApiErrorMap, useMaterialList } from 'src/features/material';
import { useSearch } from 'src/hook/search';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, passPmsApiErrors, pms } from 'src/services';

import { getMaterialColumns, getMaterialExportColumns } from './material.column';
import { materialsSearchItems } from './material.search';

type SearchValues = {} & ListMaterialsRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListMaterialsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListMaterialsRequest.Sort.UPDATE_AT_DESC,
  archived: false,
};
const toQuery = (values: SearchValues): ListMaterialsRequest => {
  return { ...defaultQuery, ...values };
};

type State = {
  editorVisible: boolean;
  importVisible: boolean;
  exportVisible: boolean;
};

const initState: State = {
  editorVisible: false,
  importVisible: false,
  exportVisible: false,
};

const reducers = {
  openEditor(state: State) {
    state.editorVisible = true;
  },
  closeEditor(state: State) {
    state.editorVisible = false;
  },
  openImport(state: State) {
    state.importVisible = true;
  },
  closeImport(state: State) {
    state.importVisible = false;
  },
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

const MaterialListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch();
  const [listMaterialsState, listMaterials] = useMaterialList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listMaterialsState.request || {};
  const [{ importVisible, exportVisible }, dispatch] = useSlice(reducers, initState);
  const materialColumns = getMaterialColumns();

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => listMaterials(listMaterialsState.request);

  const upload = async (doc: UpsertMaterialDto) =>
    pms
      .upsertMaterial({
        body: { code: doc.code, name: doc.name, description: doc.description || '' },
      })
      .catch((err: AxiosError<ApiError>) => {
        throw passPmsApiErrors(err.response.data, materialApiErrorMap);
      });
  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={materialsSearchItems}
        onSearch={handleSearch}
        loading={listMaterialsState.loading}
      />
      <AdTable
        columns={materialColumns}
        title="物料管理"
        loading={listMaterialsState.loading}
        extraTools={
          <Flex gap="small" wrap="nowrap">
            <Button
              type="primary"
              onClick={() => {
                navigate(`/product-mgt/materials/materials/new`, { replace: true });
              }}
            >
              新建
            </Button>
            <Button type="primary" onClick={dispatch.openImport}>
              导入
            </Button>
          </Flex>
        }
        dataSource={listMaterialsState.result}
        scroll={{ x: 'max-content' }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listMaterialsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {importVisible && (
        <ImportModal
          api={upload}
          isSupportConcurrency
          concurrentNumber={5}
          columns={materialColumns}
          template="物料导入表格模版.xlsx"
          onClose={dispatch.closeImport}
          onFinish={handleRefresh}
          title="物料导入"
        />
      )}
      {exportVisible && (
        <ExportModal
          api={pms.listMaterials}
          args={listMaterialsState.request}
          options={{ showRowNo: true }}
          columns={getMaterialExportColumns()}
          filename={`BubblePal物料信息表-${dayjs().format('YYYY-MM-DD')}.xlsx`}
          onClose={dispatch.closeExport}
          title={`BubblePal物料信息表导出`}
          total={listMaterialsState.total}
        />
      )}
    </>
  );
};

export default MaterialListPage;
