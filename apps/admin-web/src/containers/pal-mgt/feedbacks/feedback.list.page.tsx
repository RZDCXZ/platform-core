import { ListFeedbackRequest } from '@haivivi/pal-sdk-ts';
import { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useRef } from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useFeedbackList } from 'src/features/feedback';
import { useSearch } from 'src/hook/search';

import { getFeedbackColumns } from './feedback.column';
import { feedbackSearchItems } from './feedback.search';

type SearchValues = {
  createAt?: any;
  type?: string;
} & ListFeedbackRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListFeedbackRequest.Sort.CREATE_AT_DESC };
const toQuery = (values: SearchValues): ListFeedbackRequest => {
  const { createAt, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }

  return { ...defaultQuery, ...rest };
};

const FeedbackListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListFeedbackRequest.Sort.CREATE_AT_DESC });
  const [listState, listFeedbacks] = useFeedbackList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listState.request || {};
  const searchFormRef = useRef<FormInstance>(null);

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listFeedbacks(listState.request);

  const deviceLogColumns = getFeedbackColumns({
    search,
  });

  return (
    <>
      <SearchForm
        searchItems={feedbackSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listState.loading}
        formRef={searchFormRef}
      />
      <AdTable
        loading={listState.loading}
        title="用户反馈"
        columns={deviceLogColumns}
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

export default FeedbackListPage;
