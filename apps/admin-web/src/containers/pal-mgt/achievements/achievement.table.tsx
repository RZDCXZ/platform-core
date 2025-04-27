import { Achievement, ListAchievementsRequest } from '@haivivi/pal-sdk-ts';
import { Avatar, Button, Card, message, Space, Typography } from 'antd';
import { Link, useNavigate } from 'react-router-dom';

import { AdColumnsType, AdTable, AdTableOnChangeOpts } from 'src/components/antd/ad-table';
import ChangeDisplayOrderModal from 'src/components/change-display-order-modal';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, pal } from 'src/services';

interface PromptTableProps {
  loading: boolean;
  total: number;
  offset: number;
  limit: number;
  dataSource: Achievement[];
  onRefresh?: () => void;
  onChange?: (opt: AdTableOnChangeOpts) => void;
  add?: () => void;
  addClassify?: () => void;
  search?: ListAchievementsRequest;
}

interface State {
  // 修改displayOrder的记录
  changeDisplayOrderRecord?: string;
}

const reducers = {
  setChangeDisplayOrderRecord: (state: State, record: string) => {
    state.changeDisplayOrderRecord = record;
  },
};

const AchievementTable: React.FC<PromptTableProps> = (props) => {
  const initState: State = {
    changeDisplayOrderRecord: undefined,
  };

  const [state, dispatch] = useSlice(reducers, initState);
  const navigate = useNavigate();

  const [, updateAchievement] = useApi(pal.updateAchievement, {
    onSuccess: () => {
      message.success('排序修改成功');
      props.onRefresh && props.onRefresh();
      dispatch.setChangeDisplayOrderRecord(undefined);
    },
    onFailure: (err: ApiError) => {
      console.error(err);
      message.error('排序修改失败');
    },
  });

  const promptColumns: AdColumnsType<Achievement> = [
    {
      title: '成就 ID',
      dataIndex: 'id',
      width: 100,
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
    },
    {
      title: '成就',
      dataIndex: 'badge',
      width: 260,
      fixed: 'left',
      render: (value, record) => (
        <Card.Meta
          avatar={<Avatar shape="square" size="large" src={value} alt={value} />}
          title={<Typography.Text style={{ lineHeight: '40px' }}>{record.name}</Typography.Text>}
        />
      ),
    },
    {
      title: '分类',
      dataIndex: 'achievementType',
      width: 200,
      render: (_, record) => record.achievementType?.name,
    },
    {
      title: '匹配提示词',
      dataIndex: 'matchingPrompt',
      ellipsis: true,
      width: 400,
    },
    {
      title: '简要介绍',
      dataIndex: 'summary',
      width: 420,
    },
    {
      title: '详细介绍',
      dataIndex: 'detail',
      width: 450,
    },
    {
      title: '排序',
      dataIndex: 'displayOrder',
      render: (val, record) => (
        <Button
          type="link"
          style={{ padding: 0 }}
          onClick={() => {
            dispatch.setChangeDisplayOrderRecord(record.id);
          }}
        >
          {val}
        </Button>
      ),
      sorter: true,
      defaultSortOrder: props.search?._sort?.includes('displayOrder')
        ? props.search._sort === '-displayOrder'
          ? 'descend'
          : 'ascend'
        : null,
    },
  ];
  return (
    <>
      <AdTable
        title="成就列表"
        columns={promptColumns}
        scroll={{ x: 'max-content' }}
        extraTools={
          <Space>
            <Button
              type="link"
              onClick={() => {
                navigate('./class');
              }}
            >
              成就分类管理
            </Button>
            <Button type="primary" onClick={props.add}>
              新建成就
            </Button>
          </Space>
        }
        dataSource={props.dataSource}
        pagination={{
          total: props.total,
          current: props.offset / props.limit + 1,
          pageSize: props.limit,
        }}
        onChange={props.onChange}
        onRefresh={() => {
          props.onRefresh();
        }}
      />
      {state.changeDisplayOrderRecord && (
        <ChangeDisplayOrderModal
          onClose={() => {
            dispatch.setChangeDisplayOrderRecord(undefined);
          }}
          onOk={(order) => {
            updateAchievement({
              achievementId: state.changeDisplayOrderRecord,
              body: {
                displayOrder: order,
              },
            });
          }}
        />
      )}
    </>
  );
};

export default AchievementTable;
