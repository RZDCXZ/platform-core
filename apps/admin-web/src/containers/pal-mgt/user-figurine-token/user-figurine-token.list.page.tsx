import { ListUserFigurineTokensRequest } from '@haivivi/pal-sdk-ts';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { useUserFigurineTokenList } from 'src/features/user-figurine-token';
import { useSearch } from 'src/hook/search';

import { getUserFigurineTokenColumns } from './user-figurine-token.column';
import { userFigurineTokenSearchItems } from './user-figurine-token.search';

type SearchValues = {
  createAt?: any;
  startTransferAt?: any;
  id?: string;
  isTradable?: boolean;
  isInProtectionPeriod?: boolean;
  now?: any;
} & ListUserFigurineTokensRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListUserFigurineTokensRequest.Sort.CREATE_AT_DESC };

const toQuery = (values: SearchValues): ListUserFigurineTokensRequest => {
  const { createAt, startTransferAt, isTradable, isInProtectionPeriod, now, id, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (startTransferAt && isArray(startTransferAt) && startTransferAt[0] && startTransferAt[1]) {
    rest.startTransferAt_gt = dayjs(startTransferAt[0].toISOString()).startOf('minute').toISOString();
    rest.startTransferAt_lt = dayjs(startTransferAt[1].toISOString()).endOf('minute').toISOString();
  } else if (startTransferAt === null) {
    rest.startTransferAt_gt = undefined;
    rest.startTransferAt_lt = undefined;
  }
  if (isTradable !== undefined) {
    if (isTradable) {
      rest.transferUnlockAt_lte = now;
    } else {
      rest.transferUnlockAt_gt = now;
    }
  }
  if (isInProtectionPeriod !== undefined) {
    if (isInProtectionPeriod) {
      rest.withdrawableAfter_gt = now;
    } else {
      rest.withdrawableAfter_lte = now;
    }
  }

  if (id) {
    rest['id'] = [id];
  }

  return { ...defaultQuery, ...rest };
};

const UserFigurineTokenListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListUserFigurineTokensRequest.Sort.CREATE_AT_DESC });
  const [listUserFigurineTokenState, listUserFigurineToken] = useUserFigurineTokenList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listUserFigurineTokenState.request || {};
  const navigate = useNavigate();
  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    const now = new Date().toISOString();
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
      now,
    });
  };
  const handleRefresh = () => listUserFigurineToken(listUserFigurineTokenState.request);

  const columns = getUserFigurineTokenColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={userFigurineTokenSearchItems}
        initialValues={{
          ...search,
        }}
        onSearch={handleSearch}
        loading={listUserFigurineTokenState.loading}
      />
      <AdTable
        loading={listUserFigurineTokenState.loading}
        title="UFT"
        onAddNew={() => {
          navigate('/pal/toys/user-figurine-tokens/new');
        }}
        scroll={{ x: 'max-content' }}
        columns={columns}
        dataSource={listUserFigurineTokenState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listUserFigurineTokenState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
    </>
  );
};

export default UserFigurineTokenListPage;
