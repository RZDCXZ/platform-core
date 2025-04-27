import dayjs from 'dayjs';
import { isArray } from 'lodash';
import React, { useEffect } from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { ListDeliveryRecordQuery, listDeliveryRecords, PushDeliveryRecord } from 'src/features/push/delivery-record';
import { getPushProject } from 'src/features/push/project';
import { useSearch } from 'src/hook/search';

import { getDeliveryRecordsColumns, ListRequest, SearchValues } from './delivery-record.column';
import { pushDeliveryRecordSearchItems } from './delivery-record.search';

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

const defaultQuery: ListRequest = {
  limit: 10,
  offset: 0,
  sort: '-createdAt',
};

const toQuery = (props: SearchValues): ListDeliveryRecordQuery => {
  const { createdAt, updatedAt, sendAt, deliveredAt, readAt, ...rest } = props;

  if (createdAt && isArray(createdAt) && createdAt[0] && createdAt[1]) {
    rest.createAt_gt = dayjs(props.createdAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lte = dayjs(props.createdAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.createdAt === null) {
    rest.createAt_gte = undefined;
    rest.createAt_lte = undefined;
  }
  if (updatedAt && isArray(updatedAt) && updatedAt[0] && updatedAt[1]) {
    rest.updateAt_gte = dayjs(props.updatedAt[0].toISOString()).startOf('minute').toISOString();
    rest.updateAt_lte = dayjs(props.updatedAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.updatedAt === null) {
    rest.updateAt_gte = undefined;
    rest.updateAt_lte = undefined;
  }
  if (sendAt && isArray(sendAt) && sendAt[0] && sendAt[1]) {
    rest.sendAt_gte = dayjs(props.sendAt[0].toISOString()).startOf('minute').toISOString();
    rest.sendAt_lte = dayjs(props.sendAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.sendAt === null) {
    rest.sendAt_gte = undefined;
    rest.sendAt_lte = undefined;
  }
  if (deliveredAt && isArray(deliveredAt) && deliveredAt[0] && deliveredAt[1]) {
    rest.deliveredAt_gt = dayjs(props.deliveredAt[0].toISOString()).startOf('minute').toISOString();
    rest.deliveredAt_lte = dayjs(props.deliveredAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.deliveredAt === null) {
    rest.deliveredAt_gt = undefined;
    rest.deliveredAt_lte = undefined;
  }
  if (readAt && isArray(readAt) && readAt[0] && readAt[1]) {
    rest.readAt_gte = dayjs(props.readAt[0].toISOString()).startOf('minute').toISOString();
    rest.readAt_lte = dayjs(props.readAt[1].toISOString()).endOf('minute').toISOString();
  } else if (props.readAt === null) {
    rest.readAt_gte = undefined;
    rest.readAt_lte = undefined;
  }

  return {
    ...defaultQuery,
    ...rest,
  };
};

const DeliveryRecordListPage: React.FC = () => {
  // const nav = useNavigate();

  const [search, setSearch] = useSearch<ListRequest>({
    sort: '-createdAt',
    // offset: 0,
    // limit: 10,
  });
  const [data, setData] = React.useState<PushDeliveryRecord[]>([]);
  const [total, setTotal] = React.useState<number>(0);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [shouldFetch, setShouldFetch] = React.useState<boolean>(true);

  const getDeliveryRecords = async () => {
    if (!shouldFetch) return;
    setLoading(true);
    const res = await listDeliveryRecords(toQuery(search));
    // 并行处理每条记录的 projectName
    const reswithProject = await Promise.all(
      res?.result.map(async (record) => {
        const project = await getPushProject(record.projectId);
        return {
          ...record,
          projectName: project?.name || '', // 将 projectName 添加到每条记录中
          channelId: record.channelId || '', //将channelId添加到每条记录中
        };
      })
    );

    setData(reswithProject);
    setTotal(res.total);
    setLoading(false);
    setShouldFetch(false);
  };

  useEffect(() => {
    getDeliveryRecords();
  }, [shouldFetch]);

  const handleSearch: SearchFormProps['onSearch'] = (props) => {
    setSearch({ ...search, offset: 0, ...props });
    setShouldFetch(true);
  };

  const columns = getDeliveryRecordsColumns({ search });

  return (
    <>
      <SearchForm
        searchItems={pushDeliveryRecordSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={loading}
      />
      <AdTable
        title="投递记录"
        columns={columns}
        loading={loading}
        scroll={{ x: 'max-content' }}
        dataSource={data}
        onChange={(props) => {
          const { _limit, _offset, _sort, ...rest } = props;
          handleSearch({
            ...rest,
            limit: _limit,
            offset: _offset,
            sort: _sort as '-createdAt' | 'createdAt' | 'updatedAt' | '-updatedAt',
          });
        }}
        onRefresh={getDeliveryRecords}
        pagination={{
          total: total,
          current: toQuery(search).offset / toQuery(search).limit + 1,
          pageSize: toQuery(search).limit,
        }}
      />
    </>
  );
};

export default DeliveryRecordListPage;
