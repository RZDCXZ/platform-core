import { ListTtsModelsRequest } from '@haivivi/pal-sdk-ts';
import { Button } from 'antd';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useTTSModelList } from 'src/features/tts-model';
import { useSearch } from 'src/hook/search';

import { getTTSModelColumns } from './tts-model.column';
import { ttsModelSearchItems } from './tts-model.search';

type SearchValues = {} & ListTtsModelsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListTtsModelsRequest.Sort.UPDATE_AT_DESC };
const toQuery = (values: SearchValues): ListTtsModelsRequest => {
  return { ...defaultQuery, ...values };
};

const TTSModelListPage: React.FC = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useSearch<SearchValues>();

  const [listTTSModelsState, listTTSModels] = useTTSModelList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listTTSModelsState.request || {};

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listTTSModels(listTTSModelsState.request);

  const ttsModelColumns = getTTSModelColumns();

  return (
    <>
      <SearchForm
        searchItems={ttsModelSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listTTSModelsState.loading}
      />
      <AdTable
        loading={listTTSModelsState.loading}
        title="声音模型管理"
        columns={ttsModelColumns}
        dataSource={listTTSModelsState.result}
        scroll={{ x: 'max-content' }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        extraTools={
          <Button
            loading={listTTSModelsState.loading}
            type="primary"
            onClick={() => {
              navigate('new');
            }}
          >
            新建
          </Button>
        }
        pagination={{
          total: listTTSModelsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default TTSModelListPage;
