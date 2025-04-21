import { Card, Descriptions } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toProviderStatusText, toProviderTypeText } from 'src/features/push/provider';

import { OutletContextData } from './type';

function ProviderInfoPage() {
  const { provider } = useOutletContext<OutletContextData>();
  return (
    <>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="提供商 ID">{provider.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${provider.projectId}/info`}>{provider.projectId}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="提供商类型">{toProviderTypeText(provider.type)}</Descriptions.Item>
          <Descriptions.Item label="提供商代码">{provider.code}</Descriptions.Item>
          <Descriptions.Item label="通道状态">{toProviderStatusText(provider.status)}</Descriptions.Item>
          <Descriptions.Item label="创建人">{provider.createBy ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="更新人">{provider.updateBy ?? '--'}</Descriptions.Item>
          {provider.deleteBy && <Descriptions.Item label="删除人">{provider.deleteBy}</Descriptions.Item>}
        </Descriptions>
      </Card>
    </>
  );
}

export default ProviderInfoPage;
