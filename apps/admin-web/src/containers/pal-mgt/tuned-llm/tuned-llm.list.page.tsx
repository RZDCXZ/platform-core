import { ListTunedLlmRequest } from '@haivivi/pal-sdk-ts';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useTunedLLMList } from 'src/features/tuned-llm';
import { useSearch } from 'src/hook/search';

import { getTunedLLMColumns } from './tuned-llm.column';
import { tunedLLMSearchItems } from './tuned-llm.search';

type SearchValues = {} & ListTunedLlmRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListTunedLlmRequest.Sort.UPDATE_AT_DESC };

const toQuery = (values: SearchValues): ListTunedLlmRequest => {
  return { ...defaultQuery, ...values };
};

const TunedLLMListPage: React.FC = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useSearch<SearchValues>();

  const [listTunedLLMsState, listTunedLLMs] = useTunedLLMList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listTunedLLMsState.request || {};

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listTunedLLMs(listTunedLLMsState.request);

  const tunedLLMColumns = getTunedLLMColumns();

  return (
    <>
      <SearchForm
        searchItems={tunedLLMSearchItems}
        onSearch={handleSearch}
        initialValues={search}
        loading={listTunedLLMsState.loading}
      />
      <AdTable
        loading={listTunedLLMsState.loading}
        title="预训练大模型管理"
        columns={tunedLLMColumns}
        dataSource={listTunedLLMsState.result}
        scroll={{ x: 'max-content' }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        showColumnsFilter={false}
        extraTools={
          <Button
            loading={listTunedLLMsState.loading}
            type="primary"
            onClick={() => {
              navigate('new');
            }}
          >
            新建
          </Button>
        }
        pagination={{
          total: listTunedLLMsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default TunedLLMListPage;
