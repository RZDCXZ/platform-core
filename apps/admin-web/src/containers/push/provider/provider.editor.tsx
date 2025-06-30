import { Button, Form, Input, message, Space, Spin, Switch } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { ProjectSelect } from 'src/features/push/project';
import {
  apiErrorMap,
  createProvider,
  getProvider,
  Provider,
  ProviderTypeSelect,
  updateProvider,
} from 'src/features/push/provider';
import { ApiError, passPushApiErrors } from 'src/services';

import {
  AliyunSmsGroup,
  HuoshanyunSmsGroup,
  JiGuangAppPushGroup,
  NodemailerEmailGroup,
  PostmarkEmailGroup,
} from './provider.form';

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
  const emailEnabled = Form.useWatch(['channelConfig', 'email', 'enabled'], form);
  const marketEmailEnabled = Form.useWatch(['channelConfig', 'marketEmail', 'enabled'], form);
  const appPushEnabled = Form.useWatch(['channelConfig', 'appPush', 'enabled'], form);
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
        ['channelConfig', 'email'],
        ['channelConfig', 'marketEmail'],
        ['channelConfig', 'appPush'],
        ['extras', 'sms'],
        ['extras', 'marketSms'],
        ['extras', 'email'],
        ['extras', 'marketEmail'],
        ['extras', 'appPush'],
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
            email: undefined,
            marketEmail: undefined,
            appPush: undefined,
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
    const processedValues = { ...values, channelConfig: {}, extras: null };
    const processChannel = (channelKey: string, enabledKey: string) => {
      if (values?.channelConfig?.[enabledKey]?.enabled) {
        processedValues.channelConfig[channelKey] = {
          ...values.channelConfig[enabledKey],
          signatures: processSignatures(values.channelConfig?.[enabledKey]?.signatures),
        };
        if (values.type === 'JIGUANG') {
          const timeValue = values.extras?.appPush?.TIMETOLIVE ?? 86400;
          processedValues.extras = JSON.stringify({
            ...values.extras,
            appPush: {
              ...values.extras?.appPush,
              TIMETOLIVE: timeValue,
            },
          });
        } else {
          processedValues.extras = JSON.stringify(values.extras);
        }
      }
    };

    processChannel('sms', 'sms');
    processChannel('marketSms', 'marketSms');
    processChannel('email', 'email');
    processChannel('marketEmail', 'marketEmail');
    processChannel('appPush', 'appPush');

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
              {smsEnabled && providerType === 'HUOSHANYUN' && <HuoshanyunSmsGroup prefix="sms" />}
              {smsEnabled && providerType === 'ALIYUN' && <AliyunSmsGroup prefix="sms" />}
              <Form.Item label="是否启用营销短信" name={['channelConfig', 'marketSms', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {marketSmsEnabled && providerType === 'HUOSHANYUN' && <HuoshanyunSmsGroup prefix="marketSms" />}
              {marketSmsEnabled && providerType === 'ALIYUN' && <AliyunSmsGroup prefix="marketSms" />}
            </>
          )}
          {['NODEMAILER', 'POSTMARK'].includes(providerType) && (
            <>
              <Form.Item label="是否启用电子邮件" name={['channelConfig', 'email', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {emailEnabled && providerType === 'NODEMAILER' && <NodemailerEmailGroup prefix="email" />}
              {emailEnabled && providerType === 'POSTMARK' && <PostmarkEmailGroup prefix="email" />}
              <Form.Item label="是否启用营销邮件" name={['channelConfig', 'marketEmail', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {marketEmailEnabled && providerType === 'NODEMAILER' && <NodemailerEmailGroup prefix="marketEmail" />}
              {marketEmailEnabled && providerType === 'POSTMARK' && <PostmarkEmailGroup prefix="marketEmail" />}
            </>
          )}
          {['JIGUANG'].includes(providerType) && (
            <>
              <Form.Item label="是否启用推送通知" name={['channelConfig', 'appPush', 'enabled']}>
                <Switch defaultValue={null} />
              </Form.Item>
              {appPushEnabled && providerType === 'JIGUANG' && <JiGuangAppPushGroup prefix="appPush" />}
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
