import { Card, Col, Descriptions, Image, Row, Table } from 'antd';
import { toUpper } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';

import {
  toBooleanText,
  toChannelText,
  toProviderStatusText,
  toProviderTypeText,
  toResetText,
} from 'src/features/push/provider';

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
  const smsColumns = [
    {
      title: '默认签名',
      dataIndex: 'default',
      key: 'default',
    },
    {
      title: '验证码签名',
      dataIndex: 'verify',
      key: 'verify',
    },
    {
      title: '通知签名',
      dataIndex: 'notice',
      key: 'notice',
    },
    {
      title: '营销签名',
      dataIndex: 'marketing',
      key: 'marketing',
    },
  ];
  const quotaColumns = [
    {
      title: '渠道',
      dataIndex: 'channel',
      render: (value) => (
        <Link to={`/push/channels?type=${value === 'appPush' ? 'APP_PUSH' : toUpper(value)}`}>
          {toChannelText(value)}
        </Link>
      ),
    },
    {
      title: '限额',
      dataIndex: 'limit',
      key: 'limit',
    },
    {
      title: '已使用',
      dataIndex: 'used',
      key: 'used',
    },
    {
      title: '重置周期',
      dataIndex: 'reset',
      render: (value) => toResetText(value),
    },
  ];
  // 将 quotas 数据结构调整为表格可以使用的格式
  const quotaData = Object.keys(provider?.quotas || {}).map((channel) => {
    const quota = provider?.quotas[channel];
    return {
      channel,
      limit: quota?.limit ?? '--',
      used: quota?.used ?? '--',
      reset: quota?.reset ?? '--',
    };
  });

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
              <Descriptions.Item label="提供商类型">{toProviderTypeText(provider.type)}</Descriptions.Item>
              <Descriptions.Item label="提供商代码">{provider.code}</Descriptions.Item>
              <Descriptions.Item label="通道状态">{toProviderStatusText(provider.status)}</Descriptions.Item>
              <Descriptions.Item label="创建人">
                <Link to={`/organization/user/${provider.createBy}/info`}>{provider.createBy}</Link>
              </Descriptions.Item>
              {provider.updateBy && (
                <Descriptions.Item label="更新人">
                  <Link to={`/organization/user/${provider.updateBy}/info`}>{provider.updateBy}</Link>
                </Descriptions.Item>
              )}
              {provider.deleteBy && (
                <Descriptions.Item label="删除人">
                  <Link to={`/organization/user/${provider.deleteBy}/info`}>{provider.deleteBy}</Link>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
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
        </Col>
      </Row>
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="渠道: 推送通知">
            <Descriptions column={1}>
              <Descriptions.Item label="是否启用">
                {toBooleanText(provider?.channelConfig?.appPush?.enable) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="默认优先级">
                {provider?.channelConfig?.appPush?.strategy?.defaultPriority ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="消息生存时间">
                {provider?.channelConfig?.appPush?.strategy?.timeToLive ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="最大缓存消息数">
                {provider?.channelConfig?.appPush?.strategy?.maxCacheSize ?? '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="渠道: IOS推送通知">
            <Descriptions column={1}>
              <Descriptions.Item label="应用包名">
                {provider?.channelConfig?.appPush?.ios?.bundleId ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="APNs推送证书">
                {provider?.channelConfig?.appPush?.ios?.apnsCertificate ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="证书密码">
                {provider?.channelConfig?.appPush?.ios?.certificatePassword ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="推送环境">
                {provider?.channelConfig?.appPush?.ios?.environment ?? '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="渠道: Android推送通知-FCM配置">
            <Descriptions column={1}>
              <Descriptions.Item label="是否启用">
                {toBooleanText(provider?.channelConfig?.appPush?.android?.vendors?.fcm?.enabled) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="应用标识">
                {provider?.channelConfig?.appPush?.android?.packageName ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="firebase项目 ID">
                {provider?.channelConfig?.appPush?.android?.vendors?.fcm?.projectId ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="应用 ID">
                {provider?.channelConfig?.appPush?.android?.vendors?.fcm?.applicationId ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="API 密码">
                {provider?.channelConfig?.appPush?.android?.vendors?.fcm?.apiKey ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="消息发送者 ID">
                {provider?.channelConfig?.appPush?.android?.vendors?.fcm?.messagingSenderId ?? '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="渠道: 鸿蒙推送通知">
            <Descriptions column={1}>
              <Descriptions.Item label="应用标识">
                {provider?.channelConfig?.appPush?.harmony?.packageName ?? '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="渠道: 短信">
            <Descriptions column={1}>
              <Descriptions.Item label="是否启用">
                {toBooleanText(provider?.channelConfig?.sms?.enabled) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item>
                <Table
                  columns={smsColumns}
                  dataSource={provider?.channelConfig?.sms?.signatures}
                  pagination={false}
                  size="small"
                />
              </Descriptions.Item>
              <Descriptions.Item label="最大长度">
                {provider?.channelConfig?.sms?.limits?.maxLength ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="每日限额">
                {provider?.channelConfig?.sms?.limits?.dailyLimit ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="每分钟限制">
                {provider?.channelConfig?.sms?.limits?.rateLimitPerMinute ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="地区">{provider?.channelConfig?.sms?.region ?? '--'}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="渠道: 电子邮件">
            <Descriptions column={1}>
              <Descriptions.Item label="是否启用">
                {toBooleanText(provider?.channelConfig?.email?.enabled) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="服务器地址">
                {provider?.channelConfig?.email?.smtp?.host ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="端口号">{provider?.channelConfig?.email?.smtp?.port ?? '--'}</Descriptions.Item>
              <Descriptions.Item label="是否使用安全链接">
                {toBooleanText(provider?.channelConfig?.email?.smtp?.secure) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="用户名">
                {provider?.channelConfig?.email?.smtp?.username ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="密码">
                {provider?.channelConfig?.email?.smtp?.password ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="发件人邮箱">
                {provider?.channelConfig?.email?.sender?.email ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="发件人名称">
                {provider?.channelConfig?.email?.sender?.name ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="模版 ID 映射">
                {provider?.channelConfig?.email?.templates ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="最大附件大小">
                {provider?.channelConfig?.email?.limits?.maxAttachmentSize ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="每日发送限制">
                {provider?.channelConfig?.email?.limits?.dailyLimit ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="最大收件人数">
                {provider?.channelConfig?.email?.limits?.maxRecipients ?? '--'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="渠道: 应用内消息">
            <Descriptions column={1}>
              <Descriptions.Item label="是否启用">
                {toBooleanText(provider?.channelConfig?.inbox?.enabled) ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="默认图标">
                <Image height={100} src={provider?.channelConfig?.inbox?.defaultIcon} />
              </Descriptions.Item>
              <Descriptions.Item label="默认操作">
                {provider?.channelConfig?.inbox?.defaultAction ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="最大保留天数">
                {provider?.channelConfig?.inbox?.maxRetention ?? '--'}
              </Descriptions.Item>
              <Descriptions.Item label="是否显示角标">
                {toBooleanText(provider?.channelConfig?.inbox?.badgeEnabled) ?? '--'}
              </Descriptions.Item>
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
      <Row gutter={24} style={{ marginBottom: 24 }} align="stretch">
        <Col span={12}>
          <Card title="配额信息">
            <Descriptions column={1}>
              <Descriptions.Item label="">
                <Table columns={quotaColumns} dataSource={quotaData} pagination={false} size="small" />
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </>
  );
}

export default ProviderInfoPage;
