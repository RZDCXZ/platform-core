import { Empty, MenuProps } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import {
  DigitalContentDraft,
  listDigitalContentDraft,
  ListDigitalContentDraftQuery,
} from 'src/features/digital-content-draft';
import { useSearch } from 'src/hook/search';

import { getDigitalContentDraftColumns, ListDigitalContentDraft, SearchValues } from './digital-content-draft.columns';
import { DigitalContentDraftFilterItems } from './digital-content-draft.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListDigitalContentDraft = {
  limit: 10,
  offset: 0,
  sort: '-createAt',
};
const toQuery = (props: SearchValues): ListDigitalContentDraftQuery => {
  const { createAt, ...rest } = props;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }
  return {
    ...defaultQuery,
    ...rest,
  };
};

const DigitalContentDraftListPage: React.FC = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<ListDigitalContentDraft>({
    sort: '-createAt',
  });
  const [data, setData] = React.useState<DigitalContentDraft[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const getDigitalContentDraft = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listDigitalContentDraft(toQuery(search));

    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getDigitalContentDraft();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const columns = getDigitalContentDraftColumns({ search });
  const newItems: MenuProps['items'] = [
    {
      key: '1',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer" onClick={() => navigate(`/portal/digital-content-draft/new`)}>
          音频
        </a>
      ),
    },
    {
      key: '2',
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a rel="noopener noreferrer">视频</a>
      ),
    },
  ];
  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={DigitalContentDraftFilterItems}
        onSearch={handleSearch}
        loading={loading}
      />
      <AdTable
        columns={columns}
        showColumnsFilter={false}
        customAddItems={newItems}
        title="数字内容评审"
        loading={loading}
        scroll={{ x: 'max-content' }}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as '-createAt' | 'createAt' | 'updateAt' | '-updateAt',
          });
        }}
        onRefresh={getDigitalContentDraft}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
        locale={{ emptyText: <Empty description="暂无数据" /> }}
      />
    </>
  );
};

export default DigitalContentDraftListPage;
