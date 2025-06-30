import { InfoCircleOutlined } from '@ant-design/icons';
import { Form, Input, InputNumber, Tooltip } from 'antd';

import { EmailActionRadio, EncryptionMethodSelect, ResetSelect } from 'src/features/push/provider';
import {
  aliyunSmsConfigKeys,
  hsyunSmsConfigKeys,
  jiguangAppPushConfigKeys,
  nodeMailerEmailConfigKeys,
  postMarkEmailConfigKeys,
} from 'src/features/push/provider/constants';

export const HuoshanyunSmsGroup = ({ prefix }) => (
  <>
    <Form.Item
      label="smsAccount"
      name={['extras', prefix, hsyunSmsConfigKeys.SMS_ACCOUNT]}
      rules={[{ required: true, message: '请输入smsAccount' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="accessKeyId"
      name={['extras', prefix, hsyunSmsConfigKeys.ACCESS_KEY_ID]}
      rules={[{ required: true, message: '请输入accessKeyId' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="secretKey"
      name={['extras', prefix, hsyunSmsConfigKeys.SECRET_KEY]}
      rules={[{ required: true, message: '请输入secretKey' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="签名"
      name={['channelConfig', prefix, 'signatures']}
      rules={[{ required: true, message: '请输入签名' }]}
    >
      <Input placeholder="请输入,以英文逗号分割" allowClear />
    </Form.Item>
    <Form.Item
      label="加密名称配置"
      name={['extras', prefix, hsyunSmsConfigKeys.ENCRYPTION_CONFIG_NAME]}
      rules={[{ required: true, message: '请输入加密名称配置' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="加密方式"
      name={['extras', prefix, hsyunSmsConfigKeys.ENCRYPTION_METHOD]}
      rules={[{ required: true, message: '请输入加密方式' }]}
    >
      <EncryptionMethodSelect placeholder="请选择" allowClear />
    </Form.Item>
    <Form.Item
      label="加密密钥"
      name={['extras', prefix, hsyunSmsConfigKeys.ENCRYPTION_KEY]}
      rules={[{ required: true, message: '请输入加密密钥' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label='加密"盐"'
      name={['extras', prefix, hsyunSmsConfigKeys.ENCRYPTION_SALT]}
      rules={[{ required: true, message: '请输入加密"盐"' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="限额"
      name={['channelConfig', prefix, 'limit']}
      rules={[{ required: true, message: '请输入限额' }]}
    >
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item label="已使用" name={['channelConfig', prefix, 'used']}>
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item
      label="重置周期"
      name={['channelConfig', prefix, 'reset']}
      rules={[{ required: true, message: '请选择重置周期' }]}
    >
      <ResetSelect placeholder="请选择" allowClear />
    </Form.Item>
  </>
);

export const AliyunSmsGroup = ({ prefix }) => (
  <>
    <Form.Item
      label="访问密钥 ID"
      name={['extras', prefix, aliyunSmsConfigKeys.ACCESS_KEY_ID]}
      rules={[{ required: true, message: '请输入访问密钥 ID' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="访问密钥 Secret"
      name={['extras', prefix, aliyunSmsConfigKeys.SECRET_KEY]}
      rules={[{ required: true, message: '请输入访问密钥 Secret' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="签名"
      name={['channelConfig', prefix, 'signatures']}
      rules={[{ required: true, message: '请输入签名' }]}
    >
      <Input placeholder="请输入,以英文逗号分割" allowClear />
    </Form.Item>
    <Form.Item
      label="限额"
      name={['channelConfig', prefix, 'limit']}
      rules={[{ required: true, message: '请输入限额' }]}
    >
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item label="已使用" name={['channelConfig', prefix, 'used']}>
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item
      label="重置周期"
      name={['channelConfig', prefix, 'reset']}
      rules={[{ required: true, message: '请选择重置周期' }]}
    >
      <ResetSelect placeholder="请选择" allowClear />
    </Form.Item>
  </>
);

export const NodemailerEmailGroup = ({ prefix }) => (
  <>
    <Form.Item
      label="服务器地址"
      name={['extras', prefix, nodeMailerEmailConfigKeys.SERVER_HOST]}
      rules={[{ required: true, message: '请输入服务器地址' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="端口号"
      name={['extras', prefix, nodeMailerEmailConfigKeys.SERVER_PORT]}
      rules={[{ required: true, message: '请输入端口号' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="发件箱"
      name={['channelConfig', prefix, 'outbox']}
      rules={[{ required: true, message: '请输入发件箱' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="是否开启保护"
      name={['extras', prefix, nodeMailerEmailConfigKeys.ENABLE_ENCRYPTION]}
      rules={[{ required: true, message: '请选择是否开启保护' }]}
    >
      <EmailActionRadio />
    </Form.Item>
    <Form.Item
      label="是否开启认证保护"
      name={['extras', prefix, nodeMailerEmailConfigKeys.ENABLE_AUTH]}
      rules={[{ required: true, message: '请选择是否开启认证保护' }]}
    >
      <EmailActionRadio />
    </Form.Item>
    <Form.Item
      label="用户名"
      name={['extras', prefix, nodeMailerEmailConfigKeys.USERNAME]}
      rules={[{ required: true, message: '请输入用户名' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="密码"
      name={['extras', prefix, nodeMailerEmailConfigKeys.PASSWORD]}
      rules={[{ required: true, message: '请输入密码' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="限额"
      name={['channelConfig', prefix, 'limit']}
      rules={[{ required: true, message: '请输入限额' }]}
    >
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item label="已使用" name={['channelConfig', prefix, 'used']}>
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item
      label="重置周期"
      name={['channelConfig', prefix, 'reset']}
      rules={[{ required: true, message: '请选择重置周期' }]}
    >
      <ResetSelect placeholder="请选择" allowClear />
    </Form.Item>
  </>
);

export const PostmarkEmailGroup = ({ prefix }) => (
  <>
    <Form.Item
      label="API Token"
      name={['extras', prefix, postMarkEmailConfigKeys.API_TOKEN]}
      rules={[{ required: true, message: '请输入API Token' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="发件箱"
      name={['channelConfig', prefix, 'outbox']}
      rules={[{ required: true, message: '请输入发件箱' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="限额"
      name={['channelConfig', prefix, 'limit']}
      rules={[{ required: true, message: '请输入限额' }]}
    >
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item label="已使用" name={['channelConfig', prefix, 'used']}>
      <InputNumber placeholder="请输入" min={0} />
    </Form.Item>
    <Form.Item
      label="重置周期"
      name={['channelConfig', prefix, 'reset']}
      rules={[{ required: true, message: '请选择重置周期' }]}
    >
      <ResetSelect placeholder="请选择" allowClear />
    </Form.Item>
  </>
);
export const JiGuangAppPushGroup = ({ prefix }) => (
  <>
    <Form.Item
      label="appKey"
      name={['extras', prefix, jiguangAppPushConfigKeys.APP_KEY]}
      rules={[{ required: true, message: '请输入appKey' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label="masterSecret"
      name={['extras', prefix, jiguangAppPushConfigKeys.MASTER_SECRET]}
      rules={[{ required: true, message: '请输入masterSecret' }]}
    >
      <Input placeholder="请输入" allowClear />
    </Form.Item>
    <Form.Item
      label={
        <>
          消息生存时间 (秒)
          <Tooltip title="推送当前用户不在线时,为该用户保留多长时间的离线消息,以便其上线时再次推送。">
            <InfoCircleOutlined style={{ marginLeft: 8, color: '#9c9c9c' }} />
          </Tooltip>
        </>
      }
      name={['extras', prefix, jiguangAppPushConfigKeys.TIMETOLIVE]}
    >
      <InputNumber placeholder="请输入, 默认86400秒" min={0} max={864000} style={{ width: '30%' }} />
    </Form.Item>
  </>
);
