import { ListFigurineCardRequest } from '@haivivi/pal-sdk-ts';
import { MenuProps } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useFigurineCardList } from 'src/features/figurine-card';
import { useSearch } from 'src/hook/search';

import { getFigurineCardColumns } from './figurine-card.column';
import { figurineCardSearchItems } from './figurine-card.search';

type SearchValues = {
  createAt?: any;
  id?: string;
} & ListFigurineCardRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListFigurineCardRequest.Sort.CREATE_AT_DESC };

const toQuery = (values: SearchValues): ListFigurineCardRequest => {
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

const FigurineCardListPage: React.FC = () => {
  const nav = useNavigate();
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListFigurineCardRequest.Sort.CREATE_AT_DESC });
  const [listFigurineCardState, listFigurineCards] = useFigurineCardList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listFigurineCardState.request || {};
  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listFigurineCards(listFigurineCardState.request);

  const columns = getFigurineCardColumns({ search });
  const newItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            nav('/pal/gtm/figurine-cards/new');
          }}
        >
          单条新增
        </a>
      ),
    },
    {
      key: '2',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a
          rel="noopener noreferrer"
          onClick={() => {
            nav('/pal/gtm/figurine-card-gen-records/new');
          }}
        >
          批量创建
        </a>
      ),
    },
  ];
  return (
    <>
      <SearchForm
        searchItems={figurineCardSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listFigurineCardState.loading}
      />
      <AdTable
        loading={listFigurineCardState.loading}
        title="F卡管理"
        customAddItems={newItems}
        columns={columns}
        scroll={{ x: 'max-content' }}
        dataSource={listFigurineCardState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listFigurineCardState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default FigurineCardListPage;
