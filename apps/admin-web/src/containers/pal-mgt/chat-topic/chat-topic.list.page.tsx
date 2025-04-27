import { ListChatTopicsRequest } from '@haivivi/pal-sdk-ts';
import { Button } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useChatTopicList } from 'src/features/chat-topic';
import { useSearch } from 'src/hook/search';

import { getChatTopicColumns } from './chat-topic.column';
import { chatTopicSearchItems } from './chat-topic.search';

type SearchValues = {
  createAt?: any;
  id?: string;
} & ListChatTopicsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListChatTopicsRequest.Sort.CREATE_AT_DESC };

const toQuery = (values: SearchValues): ListChatTopicsRequest => {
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

const ChatTopicListPage: React.FC = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListChatTopicsRequest.Sort.CREATE_AT_DESC });
  const [listChatTopicState, listChatTopics] = useChatTopicList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listChatTopicState.request || {};

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listChatTopics(listChatTopicState.request);

  const columns = getChatTopicColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={chatTopicSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listChatTopicState.loading}
      />
      <AdTable
        loading={listChatTopicState.loading}
        title="聊天主题管理"
        extraTools={
          <Button
            loading={listChatTopicState.loading}
            type="primary"
            onClick={() => {
              navigate('/pal/setting/characters/chat-topics/new');
            }}
          >
            新建
          </Button>
        }
        columns={columns}
        dataSource={listChatTopicState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listChatTopicState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default ChatTopicListPage;
