import { Card, Col, Descriptions, Row } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toProviderStatusText, toProviderTypeText } from 'src/features/push/provider';

import ChannelConfigCard from './provider.card';
import { OutletContextData } from './type';

function ProviderInfoPage() {
  const { provider } = useOutletContext<OutletContextData>();

  return (
    <>
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="基本信息">
            <Descriptions column={1}>
              <Descriptions.Item label="提供商 ID">{provider.id ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="所属项目">
                <Link to={`/push/projects/${provider?.project?.id}/info`}>{provider?.project?.name}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="提供商类型">{toProviderTypeText(provider?.type)}</Descriptions.Item>
              <Descriptions.Item label="提供商代码">{provider.code}</Descriptions.Item>
              <Descriptions.Item label="状态">{toProviderStatusText(provider?.status)}</Descriptions.Item>
              <Descriptions.Item label="创建人">
                <Link to={`/organization/user/${provider?.createBy}/info`}>{provider?.createBy}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="更新人">
                {provider.updateBy ? (
                  <Link to={`/organization/user/${provider.updateBy}/info`}>{provider.updateBy}</Link>
                ) : (
                  <div>--</div>
                )}
              </Descriptions.Item>
              {provider.deleteBy && (
                <Descriptions.Item label="删除人">
                  <Link to={`/organization/user/${provider.deleteBy}/info`}>{provider.deleteBy}</Link>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="联系信息">
            <Descriptions column={1}>
              <Descriptions.Item label="联系人">{provider?.contact?.name ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="电话">{provider?.contact?.phone ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="邮箱">{provider?.contact?.email ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="网站">{provider?.contact?.website ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="备注">{provider?.contact?.notes ?? '--'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      {(provider?.type === 'HUOSHANYUN' || provider?.type === 'ALIYUN') && (
        <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
          <ChannelConfigCard title="短信" provider={provider} channelKey="sms" providerType={provider.type} />
          <ChannelConfigCard title="营销短信" provider={provider} channelKey="marketSms" providerType={provider.type} />
        </Row>
      )}

      {(provider?.type === 'NODEMAILER' || provider?.type === 'POSTMARK') && (
        <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
          <ChannelConfigCard title="电子邮件" provider={provider} channelKey="email" providerType={provider.type} />
          <ChannelConfigCard
            title="营销邮件"
            provider={provider}
            channelKey="marketEmail"
            providerType={provider.type}
          />
        </Row>
      )}
      {provider?.type === 'JIGUANG' && (
        <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
          <ChannelConfigCard title="推送通知" provider={provider} channelKey="appPush" providerType={provider.type} />
        </Row>
      )}
    </>
  );
}

export default ProviderInfoPage;
