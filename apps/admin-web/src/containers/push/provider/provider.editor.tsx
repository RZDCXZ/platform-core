import { Button, Form, Input, InputNumber, message, Space, Spin, Switch } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { ProjectSelect } from 'src/features/push/project';
import {
  apiErrorMap,
  createProvider,
  EncryptionMethodSelect,
  getProvider,
  Provider,
  ProviderTypeSelect,
  ResetSelect,
  updateProvider,
} from 'src/features/push/provider';
import { ApiError, passPushApiErrors } from 'src/services';

const ProviderEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<Provider>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const [form] = Form.useForm();

  // 新增：缓存每种类型的短信/营销短信表单数据
  const [typeFormCache, setTypeFormCache] = useState<{ [key: string]: any }>({});

  const [lastProviderType, setLastProviderType] = useState<string>();
  const getProvidersDetail = async () => {
    setLoading(true);
    const res = await getProvider(params.id);
    setData(res);
    setLoading(false);
  };
  const providerType = Form.useWatch('type', form);
  const smsEnabled = Form.useWatch(['channelConfig', 'sms', 'enabled'], form);
  const marketSmsEnabled = Form.useWatch(['channelConfig', 'marketSms', 'enabled'], form);
  useEffect(() => {
    if (isEdit) {
      getProvidersDetail();
    }
  }, []);
  useEffect(() => {
    // 首次加载 data 时，直接回显，不做切换逻辑
    if (!lastProviderType && providerType) {
      setLastProviderType(providerType);
      return;
    }
    // providerType 变化才执行缓存和切换逻辑
    if (lastProviderType && providerType && lastProviderType !== providerType) {
      // 缓存上一个类型的短信相关字段
      const smsFields = form.getFieldsValue([
        ['channelConfig', 'sms'],
        ['channelConfig', 'marketSms'],
        ['extras', 'sms'],
        ['extras', 'marketSms'],
      ]);
      setTypeFormCache((prev) => ({
        ...prev,
        [lastProviderType]: smsFields,
      }));

      // 切换类型时，恢复对应类型缓存或清空
      if (typeFormCache[providerType]) {
        form.setFieldsValue(typeFormCache[providerType]);
      } else {
        form.setFieldsValue({
          channelConfig: {
            sms: undefined,
            marketSms: undefined,
          },
          extras: undefined,
        });
      }
      setLastProviderType(providerType);
    }
  }, [providerType]);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/push/providers/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/providers', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPushApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) =>
        form.setFields([{ name: key.includes('.') ? key.split('.') : key, errors: [ne.message[key]] }])
      );
    } else {
      message.error(ne.message as string);
    }
  };
  const handleFinished = async (values: any) => {
    const processSignatures = (value: string | string[]): string[] => {
      if (value && typeof value === 'string') {
        return value
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean);
      } else if (Array.isArray(value)) {
        return value;
      }
    };
    let processedValues = {
      ...values,
      channelConfig: {},
      extras: null,
    };
    const smsEnabled = values?.channelConfig?.sms?.enabled;
    const marketSmsEnabled = values?.channelConfig?.marketSms?.enabled;
    if (smsEnabled) {
      processedValues.channelConfig.sms = {
        ...values.channelConfig.sms,
        signatures: processSignatures(values.channelConfig?.sms?.signatures),
      };
      processedValues.extras = JSON.stringify(values.extras);
    }
    if (marketSmsEnabled) {
      processedValues.channelConfig.marketSms = {
        ...values.channelConfig.marketSms,
        signatures: processSignatures(values.channelConfig?.marketSms?.signatures),
      };
      processedValues.extras = JSON.stringify(values.extras);
    }
    if (isEdit) {
      try {
        await updateProvider(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createProvider({
          ...processedValues,
          status: 'ENABLED',
        });
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    }
  };
  if (isEdit) {
    if (loading || !data) return <Spin />;
  }

  const initialValue = isEdit
    ? {
        ...data,
        projectId: data.project.id,
        extras: data.extras ? JSON.parse(data.extras) : {},
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑提供商' : '创建提供商'}</div>
      </Header>
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="off"
          onFinish={handleFinished}
          initialValues={initialValue}
        >
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商名称" name="name" rules={[{ required: true, message: '请输入提供商名称' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="提供商类型" name="type" rules={[{ required: true, message: '请选择提供商类型' }]}>
            <ProviderTypeSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item
            label="提供商代码"
            name="code"
            rules={[
              { required: true, message: '请输入提供商代码' },
              {
                validator: (_, value) => {
                  if (value && value.length < 8) {
                    return Promise.reject(new Error('提供商代码至少需要 8 位'));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="联系人" name={['contact', 'name']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="电话" name={['contact', 'phone']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="邮箱"
            name={['contact', 'email']}
            rules={[
              {
                validator: (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }
                  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                  if (!emailPattern.test(value)) {
                    return Promise.reject('请输入有效的邮箱地址');
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="网站" name={['contact', 'website']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="备注" name={['contact', 'notes']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          {['HUOSHANYUN', 'ALIYUN'].includes(providerType) && (
            <>
              <Form.Item label="是否启用短信" name={['channelConfig', 'sms', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {smsEnabled && providerType === 'HUOSHANYUN' && (
                <>
                  <Form.Item
                    label="smsAccount"
                    name={['extras', 'sms', 'SMS_ACCOUNT']}
                    rules={[{ required: true, message: '请输入smsAccount' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="accessKeyId"
                    name={['extras', 'sms', 'ACCESS_KEY_ID']}
                    rules={[{ required: true, message: '请输入accessKeyId' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="secretKey"
                    name={['extras', 'sms', 'SECRET_KEY']}
                    rules={[{ required: true, message: '请输入secretKey' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="签名"
                    name={['channelConfig', 'sms', 'signatures']}
                    rules={[{ required: true, message: '请输入签名' }]}
                  >
                    <Input placeholder="请输入,以英文逗号分割" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密名称配置"
                    name={['extras', 'sms', 'ENCRYPTION_CONFIG_NAME']}
                    rules={[{ required: true, message: '请输入加密名称配置' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密方式"
                    name={['extras', 'sms', 'ENCRYPTION_METHOD']}
                    rules={[{ required: true, message: '请输入加密方式' }]}
                  >
                    <EncryptionMethodSelect placeholder="请选择" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密密钥"
                    name={['extras', 'sms', 'ENCRYPTION_KEY']}
                    rules={[{ required: true, message: '请输入加密密钥' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label='加密"盐"'
                    name={['extras', 'sms', 'ENCRYPTION_SALT']}
                    rules={[{ required: true, message: '请输入加密"盐"' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="限额"
                    name={['channelConfig', 'sms', 'limit']}
                    rules={[{ required: true, message: '请输入限额' }]}
                  >
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item label="已使用" name={['channelConfig', 'sms', 'used']}>
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item
                    label="重置周期"
                    name={['channelConfig', 'sms', 'reset']}
                    rules={[{ required: true, message: '请输入重置周期' }]}
                  >
                    <ResetSelect placeholder="请选择" allowClear />
                  </Form.Item>
                </>
              )}
              {smsEnabled && providerType === 'ALIYUN' && (
                <>
                  <Form.Item
                    label="访问密钥 ID"
                    name={['extras', 'sms', 'ACCESS_KEY_ID']}
                    rules={[{ required: true, message: '请输入访问密钥 ID' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="访问密钥 Secret"
                    name={['extras', 'sms', 'SECRET_KEY']}
                    rules={[{ required: true, message: '请输入访问密钥 Secret' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="签名"
                    name={['channelConfig', 'sms', 'signatures']}
                    rules={[{ required: true, message: '请输入签名' }]}
                  >
                    <Input placeholder="请输入,以英文逗号分割" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="限额"
                    name={['channelConfig', 'sms', 'limit']}
                    rules={[{ required: true, message: '请输入限额' }]}
                  >
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item label="已使用" name={['channelConfig', 'sms', 'used']}>
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item
                    label="重置周期"
                    name={['channelConfig', 'sms', 'reset']}
                    rules={[{ required: true, message: '请选择重置周期' }]}
                  >
                    <ResetSelect placeholder="请选择" allowClear />
                  </Form.Item>
                </>
              )}
              <Form.Item label="是否启用营销短信" name={['channelConfig', 'marketSms', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {marketSmsEnabled && providerType === 'HUOSHANYUN' && (
                <>
                  <Form.Item
                    label="smsAccount"
                    name={['extras', 'marketSms', 'SMS_ACCOUNT']}
                    rules={[{ required: true, message: '请输入smsAccount' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="accessKeyId"
                    name={['extras', 'marketSms', 'ACCESS_KEY_ID']}
                    rules={[{ required: true, message: '请输入accessKeyId' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="secretKey"
                    name={['extras', 'marketSms', 'SECRET_KEY']}
                    rules={[{ required: true, message: '请输入secretKey' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="签名"
                    name={['channelConfig', 'marketSms', 'signatures']}
                    rules={[{ required: true, message: '请输入签名' }]}
                  >
                    <Input placeholder="请输入,以英文逗号分割" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密名称配置"
                    name={['extras', 'marketSms', 'ENCRYPTION_CONFIG_NAME']}
                    rules={[{ required: true, message: '请输入加密名称配置' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密方式"
                    name={['extras', 'marketSms', 'ENCRYPTION_METHOD']}
                    rules={[{ required: true, message: '请输入加密方式' }]}
                  >
                    <EncryptionMethodSelect placeholder="请选择" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="加密密钥"
                    name={['extras', 'marketSms', 'ENCRYPTION_KEY']}
                    rules={[{ required: true, message: '请输入加密密钥' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label='加密"盐"'
                    name={['extras', 'marketSms', 'ENCRYPTION_SALT']}
                    rules={[{ required: true, message: '请输入加密"盐"' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="限额"
                    name={['channelConfig', 'marketSms', 'limit']}
                    rules={[{ required: true, message: '请输入限额' }]}
                  >
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item label="已使用" name={['channelConfig', 'marketSms', 'used']}>
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item
                    label="重置周期"
                    name={['channelConfig', 'marketSms', 'reset']}
                    rules={[{ required: true, message: '请选择重置周期' }]}
                  >
                    <ResetSelect placeholder="请选择" allowClear />
                  </Form.Item>
                </>
              )}
              {marketSmsEnabled && providerType === 'ALIYUN' && (
                <>
                  <Form.Item
                    label="访问密钥 ID"
                    name={['extras', 'marketSms', 'ACCESS_KEY_ID']}
                    rules={[{ required: true, message: '请输入访问密钥 ID' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="访问密钥 Secret"
                    name={['extras', 'marketSms', 'SECRET_KEY']}
                    rules={[{ required: true, message: '请输入访问密钥 Secret' }]}
                  >
                    <Input placeholder="请输入" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="签名"
                    name={['channelConfig', 'marketSms', 'signatures']}
                    rules={[{ required: true, message: '请输入签名' }]}
                  >
                    <Input placeholder="请输入,以英文逗号分割" allowClear />
                  </Form.Item>
                  <Form.Item
                    label="限额"
                    name={['channelConfig', 'marketSms', 'limit']}
                    rules={[{ required: true, message: '请输入限额' }]}
                  >
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item label="已使用" name={['channelConfig', 'marketSms', 'used']}>
                    <InputNumber placeholder="请输入" min={0} />
                  </Form.Item>
                  <Form.Item
                    label="重置周期"
                    name={['channelConfig', 'marketSms', 'reset']}
                    rules={[{ required: true, message: '请选择重置周期' }]}
                  >
                    <ResetSelect placeholder="请选择" allowClear />
                  </Form.Item>
                </>
              )}
            </>
          )}
          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>

              <Button
                disabled={loading}
                type="default"
                danger
                onClick={() => {
                  if (isEdit) {
                    navigate(`/push/providers/${params.id}/info`, { replace: true });
                  } else {
                    navigate('/push/providers', { replace: true });
                  }
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
};

export default ProviderEditor;

const Header = styled.div`
  width: calc(100% + 48px);
  margin: -24px -24px 24px -24px;
  padding: 24px;
  background-color: white;
  .title {
    font-size: 20px;
    font-weight: 650;
  }
`;

const Body = styled.div`
  width: 100%;
  background: white;
  padding: 24px;
  display: flex;
  justify-content: center;
  position: relative;
`;
