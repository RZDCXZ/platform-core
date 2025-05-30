import { ListFigurineCardGenRecordRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useFigurineCardGenRecordList } from 'src/features/figurine-card-gen-record';
import { useSearch } from 'src/hook/search';

import { getFigurineCardGenRecordColumns } from './figurine-card-gen-record.column';
import { figurineCardGenRecordSearchItems } from './figurine-card-gen-record.search';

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

const FigurineCardGenRecordListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListFigurineCardGenRecordRequest.Sort.CREATE_AT_DESC });
  const [listFigurineState, listFigurines] = useFigurineCardGenRecordList(toQuery(search));
  // @ts-ignore
  const { _limit: limit = 10, _offset: offset = 0 } = listFigurineState.request || {};
  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listFigurines(listFigurineState.request);

  const columns = getFigurineCardGenRecordColumns({ search });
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
        onAddNew={() => {}}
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

export default FigurineCardGenRecordListPage;
