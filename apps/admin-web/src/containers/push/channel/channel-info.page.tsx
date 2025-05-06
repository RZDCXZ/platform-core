import { Card, Descriptions } from 'antd';
import { isArray } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';

import { toChannelStatusText, toChannelTypeText } from 'src/features/push/channel';

import { OutletContextData } from './type';

function ChannelInfoPage() {
  const { channel } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="渠道 ID">{channel.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${channel?.project?.id}/info`}>{channel?.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="渠道类型">{toChannelTypeText(channel.type)}</Descriptions.Item>
          <Descriptions.Item label="渠道名称">{channel.name ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="提供商">
            {isArray(channel.providers) ? channel.providers.map((provider) => provider.name).join(', ') : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="状态">{toChannelStatusText(channel.status)}</Descriptions.Item>
          <Descriptions.Item label="状态描述信息">{channel.statusMessage}</Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${channel.createBy}/info`}>{channel.createBy}</Link>
          </Descriptions.Item>
          {channel.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${channel.updateBy}/info`}>{channel.updateBy}</Link>
            </Descriptions.Item>
          )}
          {channel.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${channel.deleteBy}/info`}>{channel.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>
    </>
  );
}

export default ChannelInfoPage;
