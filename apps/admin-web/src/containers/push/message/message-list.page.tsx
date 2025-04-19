import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ListMessageQuery, listMessages, Message } from 'src/features/push/message';
import { useSearch } from 'src/hook/search';

import { getMessageColumns, ListRequest, SearchValues } from './message.column';
import { messageSearchItems } from './message.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: '-createAt',
};

const toQuery = (props: SearchValues): ListMessageQuery => {
  const { createAt, scheduledAt, expiresAt, isDeleted, ...rest } = props;
  if (typeof rest.tags === 'string') {
    rest.tags = (rest.tags as string)
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag !== '');
  } else if (isArray(rest.tags)) {
    rest.tags = rest.tags.map((tag) => (typeof tag === 'string' ? tag.trim() : '')).filter((tag) => tag !== '');
  } else {
    rest.tags = [];
  }

  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(props.createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lte = undefined;
  }
  if (scheduledAt && isArray(scheduledAt) && scheduledAt[0] && scheduledAt[1]) {
    rest.scheduledAt_gt = dayjs(props.scheduledAt[0].toISOString()).startOf('minute').toISOString();
    rest.scheduledAt_lte = dayjs(props.scheduledAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.scheduledAt === null) {
    rest.scheduledAt_gt = undefined;
    rest.scheduledAt_lte = undefined;
  }
  if (expiresAt && isArray(expiresAt) && expiresAt[0] && expiresAt[1]) {
    rest.expiresAt_gt = dayjs(props.expiresAt[0].toISOString()).startOf('minute').toISOString();
    rest.expiresAt_lte = dayjs(props.expiresAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.expiresAt === null) {
    rest.expiresAt_gt = undefined;
    rest.expiresAt_lte = undefined;
  }
  return {
    ...defaultQuery,
    ...rest,
    ...(isDeleted === true && { onlyDeleted: true }),
    ...(isDeleted === undefined && { withDeleted: true }),
  };
};

const MessageListPage: React.FC = () => {
  const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    sort: '-createAt',
  });
  const [data, setData] = React.useState<Message[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);
  const getMessages = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listMessages(toQuery(search));
    setData(res.result);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getMessages();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const handleOpenEditor = () => {
    nav(`/push/messages/new`);
  };

  const columns = getMessageColumns({ search });

  return (
    <>
      <SearchForm searchItems={messageSearchItems} initialValues={search} onSearch={handleSearch} loading={loading} />
      <AdTable
        title="消息管理"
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
        onRefresh={getMessages}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default MessageListPage;
