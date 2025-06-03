import { ListAccessPolicyRequest } from '@haivivi/pal-sdk-ts';
import { Button, message, Tooltip } from 'antd';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import folderSyncIcon from 'src/assets/folder-sync.svg';
import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useAccessPolicyList } from 'src/features/access-policy/crud';
import { useSearch } from 'src/hook/search';

import { getAccessPolicyColumns } from './access-policy.column';
import { accessPolicySearchItems } from './access-policy.search';

type SearchValues = ListAccessPolicyRequest & {
  scope?: string;
  scopeLevel?: string;
  resource?: string;
  resourceType?: string;
};

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListAccessPolicyRequest.Sort.DISPLAY_ORDER };

const toQuery = (values: SearchValues): ListAccessPolicyRequest => {
  console.log('toQuery', values);
  const { scope, scopeLevel, ...rest } = values;
  // 将 scope 和 resource 转换为对应的类型
  if (scope || scopeLevel) {
    rest.scopes = [`${scopeLevel || ''}:${scope || ''}`];
  }
  return { ...defaultQuery, ...rest };
};

const AccessPolicyListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListAccessPolicyRequest.Sort.DISPLAY_ORDER });
  const [listState, listAccessPolicies] = useAccessPolicyList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listState.request || {};

  const columns = getAccessPolicyColumns({ search });

  const handleRefresh = () => listAccessPolicies(listState.request);

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    console.log(values);
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values,
    });
  };

  const handleOpenEditor = () => {
    nav('/pal/access-policy/new');
  };
  useEffect(() => {
    if (listState.error) {
      message.error('筛选参数输入有误!');
    }
  }, [listState.error]);
  return (
    <>
      <SearchForm
        searchItems={accessPolicySearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listState.loading}
      />

      <AdTable
        loading={listState.loading}
        extraTools={
          <Tooltip title="同步小塑像访问策略">
            <Button
              type="link"
              href="/pal/access-policy/rebuild-from-uft"
              style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
              icon={<img style={{ width: '18px' }} alt="同步小塑像访问策略" src={folderSyncIcon} />}
            />
          </Tooltip>
        }
        title="访问策略"
        onAddNew={handleOpenEditor}
        columns={columns}
        dataSource={listState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default AccessPolicyListPage;
