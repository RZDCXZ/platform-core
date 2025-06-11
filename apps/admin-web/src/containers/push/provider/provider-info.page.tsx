import { Card, Col, Descriptions, Row } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { toProviderStatusText, toProviderTypeText, toResetText } from 'src/features/push/provider';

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
          {provider?.channelConfig?.sms?.enabled && (
            <Col span={12}>
              <Card title="渠道: 短信">
                <Descriptions column={1}>
                  {provider?.type === 'HUOSHANYUN' && (
                    <>
                      <Descriptions.Item label="smsAccount">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.SMS_ACCOUNT) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="accessKeyId">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ACCESS_KEY_ID) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="secretKey">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.SECRET_KEY) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}
                  {provider?.type === 'ALIYUN' && (
                    <>
                      <Descriptions.Item label="访问密钥 ID">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ACCESS_KEY_ID) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="访问密钥 Secret">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.SECRET_KEY) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}

                  <Descriptions.Item label="签名">
                    {provider?.channelConfig?.sms?.signatures.join(',') ?? '--'}
                  </Descriptions.Item>
                  {provider?.type === 'HUOSHANYUN' && (
                    <>
                      <Descriptions.Item label="加密名称配置">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ENCRYPTION_CONFIG_NAME) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="加密方式">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ENCRYPTION_METHOD) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="加密密钥">
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ENCRYPTION_KEY) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label='加密"盐"'>
                        {(provider?.extras && JSON.parse(provider?.extras).sms?.ENCRYPTION_SALT) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}
                  <Descriptions.Item label="限额">{provider?.channelConfig?.sms?.limit ?? '--'}</Descriptions.Item>
                  <Descriptions.Item label="已使用">{provider?.channelConfig?.sms?.used ?? '--'}</Descriptions.Item>
                  <Descriptions.Item label="重置周期">
                    {toResetText(provider?.channelConfig?.sms?.reset) ?? '--'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          )}
          {provider?.channelConfig?.marketSms?.enabled && (
            <Col span={12}>
              <Card title="渠道: 营销短信">
                <Descriptions column={1}>
                  {provider?.type === 'HUOSHANYUN' && (
                    <>
                      <Descriptions.Item label="smsAccount">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.SMS_ACCOUNT) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="accessKeyId">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ACCESS_KEY_ID) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="secretKey">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.SECRET_KEY) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}
                  {provider?.type === 'ALIYUN' && (
                    <>
                      <Descriptions.Item label="访问密钥 ID">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ACCESS_KEY_ID) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="访问密钥 Secret">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.SECRET_KEY) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}
                  <Descriptions.Item label="签名">
                    {provider?.channelConfig?.marketSms?.signatures ?? '--'}
                  </Descriptions.Item>
                  {provider?.type === 'HUOSHANYUN' && (
                    <>
                      <Descriptions.Item label="加密名称配置">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ENCRYPTION_CONFIG_NAME) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="加密方式">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ENCRYPTION_METHOD) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="加密密钥">
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ENCRYPTION_KEY) ?? '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label='加密"盐"'>
                        {(provider?.extras && JSON.parse(provider?.extras).marketSms?.ENCRYPTION_SALT) ?? '--'}
                      </Descriptions.Item>
                    </>
                  )}
                  <Descriptions.Item label="限额">
                    {provider?.channelConfig?.marketSms?.limit ?? '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="已使用">
                    {provider?.channelConfig?.marketSms?.used ?? '--'}
                  </Descriptions.Item>
                  <Descriptions.Item label="重置周期">
                    {toResetText(provider?.channelConfig?.marketSms?.reset) ?? '--'}
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            </Col>
          )}
        </Row>
      )}
    </>
  );
}

export default ProviderInfoPage;
