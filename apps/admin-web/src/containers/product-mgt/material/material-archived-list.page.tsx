import { ListMaterialsRequest, Material } from '@haivivi/pms-sdk-ts';
import { message } from 'antd';
import React from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useMaterialList } from 'src/features/material';
import { useSearch } from 'src/hook/search';
import { useApi } from 'src/lib/react-api';
import { pms } from 'src/services';

import { getMaterialArchivedColumns } from './material-archived.column';
import { materialsArchivedSearchItems } from './material-archived.search';

type SearchValues = {} & ListMaterialsRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListMaterialsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListMaterialsRequest.Sort.UPDATE_AT_DESC,
  archived: true,
};

const toQuery = (values: SearchValues): ListMaterialsRequest => {
  return { ...defaultQuery, ...values };
};

const MaterialArchivedListPage: React.FC = () => {
  const [search, setSearch] = useSearch();
  const [listMaterialsState, listMaterials] = useMaterialList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listMaterialsState.request || {};

  const [, updateMaterial] = useApi(pms.updateMaterial, {
    onSuccess: () => {
      message.success('恢复成功');
      listMaterials(listMaterialsState.request);
    },
    onFailure: (err) => {
      message.error(err.message);
    },
  });

  const materialColumns = getMaterialArchivedColumns({
    onRecovery: (record: Material) => {
      updateMaterial({ materialId: record.id, body: { archived: false, archiveAt: null } });
    },
  });

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => listMaterials(listMaterialsState.request);

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={materialsArchivedSearchItems}
        onSearch={handleSearch}
        loading={listMaterialsState.loading}
      />
      <AdTable
        columns={materialColumns}
        title="已存档物料"
        loading={listMaterialsState.loading}
        dataSource={listMaterialsState.result}
        scroll={{ x: 'max-content' }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listMaterialsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default MaterialArchivedListPage;
