import { Card, Col, Descriptions } from 'antd';

import {
  aliyunSmsConfigKeys,
  hsyunSmsConfigKeys,
  jiguangAppPushConfigKeys,
  nodeMailerEmailConfigKeys,
  postMarkEmailConfigKeys,
} from 'src/features/push/provider/constants';

const ChannelConfigCard = ({ title, provider, channelKey, providerType }) => {
  const config = provider?.channelConfig?.[channelKey];
  if (!config?.enabled) return null;
  const renderFields = (provider, channelKey, providerType) => {
    const config = provider?.channelConfig?.[channelKey];
    if (!config?.enabled) return null;

    const extras = provider.extras ? JSON.parse(provider.extras) : {};
    const channelExtras = extras[channelKey] || {};

    const fields = [];

    // SMS 类型：HUOSHANYUN / ALIYUN
    if (providerType === 'HUOSHANYUN') {
      fields.push(
        <Descriptions.Item label="smsAccount">
          {channelExtras[hsyunSmsConfigKeys.SMS_ACCOUNT] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="accessKeyId">
          {channelExtras[hsyunSmsConfigKeys.ACCESS_KEY_ID] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="secretKey">{channelExtras[hsyunSmsConfigKeys.SECRET_KEY] ?? '--'}</Descriptions.Item>,
        <Descriptions.Item label="加密名称配置">
          {channelExtras[hsyunSmsConfigKeys.ENCRYPTION_CONFIG_NAME] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="加密方式">
          {channelExtras[hsyunSmsConfigKeys.ENCRYPTION_METHOD] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="加密密钥">
          {channelExtras[hsyunSmsConfigKeys.ENCRYPTION_KEY] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label='加密"盐"'>
          {channelExtras[hsyunSmsConfigKeys.ENCRYPTION_SALT] ?? '--'}
        </Descriptions.Item>
      );
    } else if (providerType === 'ALIYUN') {
      fields.push(
        <Descriptions.Item label="访问密钥 ID">
          {channelExtras[aliyunSmsConfigKeys.ACCESS_KEY_ID] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="访问密钥 Secret">
          {channelExtras[aliyunSmsConfigKeys.SECRET_KEY] ?? '--'}
        </Descriptions.Item>
      );
    }

    // 所有 SMS 渠道通用字段
    if (['HUOSHANYUN', 'ALIYUN'].includes(providerType)) {
      fields.push(
        <Descriptions.Item label="签名">
          {Array.isArray(config.signatures) ? config.signatures.join(',') : (config.signatures ?? '--')}
        </Descriptions.Item>
      );
    }

    // Email 类型：NODEMAILER / POSTMARK
    if (providerType === 'NODEMAILER') {
      fields.push(
        <Descriptions.Item label="服务器地址">
          {channelExtras[nodeMailerEmailConfigKeys.SERVER_HOST] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="端口号">
          {channelExtras[nodeMailerEmailConfigKeys.SERVER_PORT] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="是否开启保护">
          {channelExtras[nodeMailerEmailConfigKeys.ENABLE_ENCRYPTION] ? '是' : '否'}
        </Descriptions.Item>,
        <Descriptions.Item label="是否开启认证保护">
          {channelExtras[nodeMailerEmailConfigKeys.ENABLE_AUTH] ? '是' : '否'}
        </Descriptions.Item>,
        <Descriptions.Item label="用户名">
          {channelExtras[nodeMailerEmailConfigKeys.USERNAME] ?? '--'}
        </Descriptions.Item>,
        <Descriptions.Item label="密码">{channelExtras[nodeMailerEmailConfigKeys.PASSWORD] ?? '--'}</Descriptions.Item>
      );
    } else if (providerType === 'POSTMARK') {
      fields.push(
        <Descriptions.Item label="API Token">
          {channelExtras[postMarkEmailConfigKeys.API_TOKEN] ?? '--'}
        </Descriptions.Item>
      );
    }

    // 所有 EMAIL 渠道通用字段
    if (['NODEMAILER', 'POSTMARK'].includes(providerType)) {
      fields.push(<Descriptions.Item label="发件箱">{config.outbox ?? '--'}</Descriptions.Item>);
    }

    // 所有 appPush 渠道通用字段
    if (['JIGUANG'].includes(providerType)) {
      fields.push(
        <>
          <Descriptions.Item label="appKey">
            {channelExtras[jiguangAppPushConfigKeys.APP_KEY] ?? '--'}
          </Descriptions.Item>
          <Descriptions.Item label="masterSecret">
            {channelExtras[jiguangAppPushConfigKeys.MASTER_SECRET] ?? '--'}
          </Descriptions.Item>
          <Descriptions.Item label="消息生存时间 (秒)">
            {channelExtras[jiguangAppPushConfigKeys.TIMETOLIVE] ?? '--'}
          </Descriptions.Item>
          <Descriptions.Item label="是否支持iOS">{config.ios?.enabled ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="是否支持Android">{config.android?.enabled ? '是' : '否'}</Descriptions.Item>
          <Descriptions.Item label="vendors">
            {config.android?.vendors?.filter(Boolean).join(',') || '--'}
          </Descriptions.Item>
          <Descriptions.Item label="是否支持鸿蒙">{config.harmony?.enabled ? '是' : '否'}</Descriptions.Item>
        </>
      );
    }

    return fields;
  };
  return (
    <Col span={12}>
      <Card title={`渠道: ${title}`}>
        <Descriptions column={1}>
          {/* 根据 providerType 渲染不同的字段 */}
          {renderFields(provider, channelKey, providerType)}
        </Descriptions>
      </Card>
    </Col>
  );
};
export default ChannelConfigCard;
