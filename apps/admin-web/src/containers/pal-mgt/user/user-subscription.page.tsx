import { ListSubscriptionsRequest } from '@haivivi/pal-sdk-ts';
import { useParams } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { useSubscriptionList } from 'src/features/pal-user';
import { useSearch } from 'src/hook/search';

import { getUserSubscriptionColumns } from './user-subscription.column';

const defaultQuery: ListSubscriptionsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListSubscriptionsRequest.Sort.CREATE_AT_DESC,
};

type SearchValues = {} & ListSubscriptionsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const toQuery = (props: SearchValues): ListSubscriptionsRequest => {
  return { ...defaultQuery, ...props };
};

function UserSubscriptionPage() {
  const { id: userId } = useParams();
  const [search, setSearch] = useSearch<SearchValues>();
  const [{ result: subscription = [], loading, request, total }, listSubscriptions] = useSubscriptionList({
    ...toQuery(search),
    uid: userId,
  });
  const { _limit: limit = 10, _offset: offset = 0 } = request || {};

  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listSubscriptions(request);
  const columns = getUserSubscriptionColumns();

  return (
    <div>
      <AdTable
        columns={columns}
        title="套餐订阅"
        loading={loading}
        scroll={{ x: 'max-content' }}
        dataSource={subscription}
        onChange={handleSearch}
        pagination={{
          total: total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
        onRefresh={handleRefresh}
      />
    </div>
  );
}

export default UserSubscriptionPage;
