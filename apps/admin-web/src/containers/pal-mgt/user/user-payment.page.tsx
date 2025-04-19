import { ListPaymentsRequest } from '@haivivi/pal-sdk-ts';
import { useParams } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { usePaymentList } from 'src/features/pal-user';
import { useSearch } from 'src/hook/search';

import { getUserPaymentColumns } from './user-payment.column';

const defaultQuery: ListPaymentsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListPaymentsRequest.Sort.CREATE_AT_DESC,
};

type SearchValues = {} & ListPaymentsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const toQuery = (props: SearchValues): ListPaymentsRequest => {
  return { ...defaultQuery, ...props };
};

function UserPaymentPage() {
  const { id: userId } = useParams();
  const [search, setSearch] = useSearch<SearchValues>();
  const [{ result: Payment = [], loading, request, total }, listPayments] = usePaymentList({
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
  const handleRefresh = () => listPayments(request);
  const columns = getUserPaymentColumns();

  return (
    <div>
      <AdTable
        columns={columns}
        title="开通记录"
        loading={loading}
        scroll={{ x: 'max-content' }}
        dataSource={Payment}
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

export default UserPaymentPage;
