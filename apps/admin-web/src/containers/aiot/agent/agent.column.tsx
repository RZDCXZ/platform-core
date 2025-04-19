import { Agent, ListProjectAgentsRequest } from '@haivivi/aiot-sdk-ts';
import { Link } from 'react-router-dom';

import { AdColumnsType } from 'src/components/antd/ad-table';
import { ymdhms } from 'src/lib/lang/time';

export type ListRequest = Omit<ListProjectAgentsRequest, 'projectKey'>;

export type SearchValues = {
  createAt?: any;
} & ListRequest;

type AgentColumnsProps = {
  search: SearchValues;
  projectKey: string;
};

export const getAgentColumns = (props: AgentColumnsProps): AdColumnsType<Agent> => {
  const { search, projectKey } = props;
  return [
    {
      title: 'ID',
      dataIndex: 'id',
      render: (id) => <Link to={`/aiot/projects/${projectKey}/agents/${id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: '对应设备 ID',
      dataIndex: 'gearId',
    },
    {
      title: '创建时间',
      dataIndex: 'createAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?._sort?.includes('createAt')
        ? search._sort === 'createAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
    {
      title: '更新时间',
      dataIndex: 'updateAt',
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?._sort?.includes('updateAt')
        ? search._sort === 'updateAt'
          ? 'ascend'
          : 'descend'
        : null,
    },
    {
      title: '创建者',
      dataIndex: 'createBy',
    },
  ];
};
