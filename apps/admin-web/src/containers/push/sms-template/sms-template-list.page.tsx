import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { listSMSTemplates, ListSMSTemplatesQuery, SMSTemplate } from 'src/features/push/sms-template';
import { useSearch } from 'src/hook/search';

import { getSMSTemplateColumns, ListRequest, SearchValues } from './sms-template.column';
import { smsTemplateSearchItems } from './sms-template.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: '-createAt',
};

const toQuery = (props: SearchValues): ListSMSTemplatesQuery => {
  const { createAt, isDeleted, ...rest } = props;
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
    ...(isDeleted === true && { onlyDeleted: true }),
    ...(isDeleted === undefined && { withDeleted: true }),
  };
};

const SMSTemplateListPage: React.FC = () => {
  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    sort: '-createAt',
  });
  const [data, setData] = React.useState<SMSTemplate[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const getSMSTemplates = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listSMSTemplates(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getSMSTemplates();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const handleOpenEditor = () => {
    nav(`/push/sms-templates/new`);
  };

  const columns = getSMSTemplateColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={smsTemplateSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={loading}
      />
      <AdTable
        title="短信模版"
        columns={columns}
        onAddNew={handleOpenEditor}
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
        onRefresh={getSMSTemplates}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default SMSTemplateListPage;
