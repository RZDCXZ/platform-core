import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ListPartnerQuery, listPartners, Partner } from 'src/features/partner';
import { hasPermission } from 'src/features/role';
import { useSession } from 'src/features/session';
import { useSearch } from 'src/hook/search';

import { getPartnerColumns, ListRequest, SearchValues } from './partner.column';
import { partnerSearchItems } from './partner.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: '-createAt',
};

const toQuery = (props: SearchValues): ListPartnerQuery => {
  return {
    ...defaultQuery,
    ...props,
  };
};

const PartnerListPage: React.FC = () => {
  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    sort: '-createAt',
  });
  const [data, setData] = React.useState<Partner[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const getPartners = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listPartners(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getPartners();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const handleOpenEditor = () => {
    nav(`/portal/partners/new`);
  };

  const columns = getPartnerColumns({ search });

  const session = useSession();

  return (
    <>
      <SearchForm searchItems={partnerSearchItems} initialValues={search} onSearch={handleSearch} loading={loading} />
      <AdTable
        title="合作伙伴管理"
        columns={columns}
        onAddNew={hasPermission('/portal/partners/create', session.user.roles || []) ? handleOpenEditor : undefined}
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
        onRefresh={getPartners}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default PartnerListPage;
