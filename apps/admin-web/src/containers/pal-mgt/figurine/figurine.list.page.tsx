import { ListFigurineRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useFigurineList } from 'src/features/figurine';
import { useSearch } from 'src/hook/search';

import { getFigurineColumns } from './figurine.column';
import { figurineSearchItems } from './figurine.search';

type SearchValues = {
  createAt?: any;
  id?: string;
} & ListFigurineRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListFigurineRequest.Sort.CREATE_AT_DESC };

const toQuery = (values: SearchValues): ListFigurineRequest => {
  const { createAt, id, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (id) {
    rest['id'] = [id];
  }

  return { ...defaultQuery, ...rest };
};

const FigurineListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListFigurineRequest.Sort.CREATE_AT_DESC });
  const [listFigurineState, listFigurines] = useFigurineList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listFigurineState.request || {};
  const navigate = useNavigate();
  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listFigurines(listFigurineState.request);

  const columns = getFigurineColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={figurineSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listFigurineState.loading}
      />
      <AdTable
        loading={listFigurineState.loading}
        title="小塑像管理"
        onAddNew={() => {
          navigate('/pal/setting/characters/figurines/new');
        }}
        scroll={{ x: 'max-content' }}
        columns={columns}
        dataSource={listFigurineState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listFigurineState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default FigurineListPage;
