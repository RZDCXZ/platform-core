import { Card, Descriptions } from 'antd';
import { isArray } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';

import { toMessageStatusText } from 'src/features/push/message';
import { ymdhms } from 'src/lib/lang/time';

import { OutletContextData } from './type';

function MessageInfoPage() {
  const { message } = useOutletContext<OutletContextData>();
  return (
    <div style={{ display: 'flex', gap: '24px' }}>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="消息 ID">{message.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${message.projectId}/info`}>{message.projectId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="消息标签">
            {isArray(message.tags) ? message.tags.join(', ') : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="状态">{toMessageStatusText(message.status)}</Descriptions.Item>
          <Descriptions.Item label="计划发送时间">{ymdhms(message.scheduledAt) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="过期时间">{ymdhms(message.expiresAt) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="创建人">{message.createBy ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="更新人">{message.updateBy ?? '--'}</Descriptions.Item>
          {message.deleteBy && <Descriptions.Item label="删除人">{message.deleteBy}</Descriptions.Item>}
        </Descriptions>
      </Card>
      <Card title="状态概览">
        <Descriptions column={1}>
          <Descriptions.Item label="总接收者数">{message.statusSummary?.total ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送成功数">{message.statusSummary?.sent ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="送达数">{message.statusSummary?.delivered ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="已读数">{message.statusSummary?.read ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送失败数">{message.statusSummary?.failed ?? '--'}</Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}

export default MessageInfoPage;
