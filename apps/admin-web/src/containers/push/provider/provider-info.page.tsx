import { Card, Descriptions, Table } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toProviderStatusText, toProviderTypeText } from 'src/features/push/provider';

import { OutletContextData } from './type';

function ProviderInfoPage() {
  const { provider } = useOutletContext<OutletContextData>();
  // 定义表格列
  const columns = [
    {
      title: '证书类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
    },
    {
      title: '证书内容',
      dataIndex: 'content',
      key: 'content',
    },
    {
      title: '证书密码',
      dataIndex: 'password',
      key: 'password',
    },
    {
      title: '环境',
      dataIndex: 'environment',
      key: 'environment',
    },
  ];
  return (
    <div style={{ display: 'flex', gap: '24px' }}>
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
      <Card title="认证信息">
        <Descriptions column={1}>
          <Descriptions.Item label="应用秘钥 Key">{provider.auth.appKey ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="应用秘钥 Secret">{provider.auth.appSecret ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="应用 ID">{provider.auth.appId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="主密钥">{provider.auth.masterSecret ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="访问秘钥 ID">{provider.auth.accessKeyId ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="访问秘钥 Secret">{provider.auth.accessKeySecret ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="服务器秘钥">{provider.auth.serverKey ?? '--'}</Descriptions.Item>
          <Descriptions.Item>
            <Table columns={columns} dataSource={provider.auth.certificates} pagination={false} size="small" />
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </div>
  );
}

export default ProviderInfoPage;
