import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import { ProjectSelect } from 'src/features/push/project';
import {
  apiErrorMap,
  BooleanSelect,
  channelUiList,
  createProvider,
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
  const getProvidersDetail = async () => {
    setLoading(true);
    const res = await getProvider(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    if (isEdit) {
      getProvidersDetail();
    } else {
      const initialQuotas = channelUiList.map((channel) => ({
        channel: channel.text,
        limit: '',
        used: '',
        reset: '',
      }));
      form.setFieldsValue({ quotas: initialQuotas });
    }
  }, []);

  useEffect(() => {
    if (isEdit && data) {
      const quotasArray = channelUiList.map((channel) => {
        const channelData = data?.quotas && data?.quotas[channel.value];
        return {
          channel: channel.text,
          limit: channelData?.limit || '',
          used: channelData?.used || '',
          reset: channelData?.reset || '',
        };
      });
      form.setFieldsValue({ quotas: quotasArray });
    }
  }, [data]);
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
    const processedValues = {
      ...values,
      channelConfig: {
        ...values.channelConfig,
        email: {
          ...values.channelConfig.email,
          smtp: {
            ...values.channelConfig.email.smtp,
            port: Number(values.channelConfig.email.smtp.port),
          },
        },
      },
      quotas: values.quotas.reduce((acc, quota) => {
        const channel = channelUiList.find((item) => item.text === quota.channel)?.value;
        acc[channel] = {
          limit: quota.limit,
          used: quota.used,
          reset: quota.reset,
        };
        return acc;
      }, {}),
    };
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
          status: 'ACTIVE',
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
          <InFoTitle>基本信息</InFoTitle>
          <Form.Item label="提供商名称" name="name" rules={[{ required: true, message: '请输入提供商名称' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商类型" name="type" rules={[{ required: true, message: '请选择提供商类型' }]}>
            <ProviderTypeSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商代码" name="code" rules={[{ required: true, message: '请输入提供商代码' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>认证信息</div>
          </InFoTitle>
          <Form.Item label="应用秘钥 Key" name={['auth', 'appKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用秘钥 Secret" name={['auth', 'appSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用 ID" name={['auth', 'appId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="主密钥" name={['auth', 'masterSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问秘钥 ID" name={['auth', 'accessKeyId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问秘钥 Secret" name={['auth', 'accessKeySecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="服务器秘钥" name={['auth', 'serverKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">证书类型</div>
              <div className="content">证书内容</div>
              <div className="password">证书密码</div>
              <div className="env">环境</div>
            </TableHeader>
          </Form.Item>
          <Form.Item label="" name={['auth', 'certificates']} rules={[{ required: true }]}>
            <Form.List name={['auth', 'certificates']}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item
                        {...field}
                        name={[field.name, 'type']}
                        rules={[{ required: true, message: '请输入证书类型' }]}
                      >
                        <Input placeholder="证书类型" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'content']}
                        rules={[{ required: true, message: '请输入证书内容' }]}
                      >
                        <Input placeholder="证书内容" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'password']}>
                        <Input placeholder="证书密码" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'environment']}>
                        <Input placeholder="环境" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <MinusCircleOutlined onClick={() => remove(field.name)} />
                    </Space>
                  ))}
                  <Form.Item>
                    <Button type="link" onClick={() => add()} icon={<PlusOutlined />}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>推送通知</div>
          </InFoTitle>
          <Form.Item
            label="是否启用"
            name={['channelConfig', 'appPush', 'enable']}
            rules={[{ required: true, message: '请选择是否启用' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="默认优先级" name={['channelConfig', 'appPush', 'strategy', 'defaultPriority']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="消息生存时间" name={['channelConfig', 'appPush', 'strategy', 'timeToLive']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="最大缓存消息数" name={['channelConfig', 'appPush', 'strategy', 'maxCacheSize']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>IOS推送通知</div>
          </InFoTitle>
          <Form.Item
            label="应用包名"
            name={['channelConfig', 'appPush', 'ios', 'bundleId']}
            rules={[{ required: true, message: '请输入应用包名' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="APNs推送证书" name={['channelConfig', 'appPush', 'ios', 'apnsCertificate']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="证书密码" name={['channelConfig', 'appPush', 'ios', 'certificatePassword']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="推送环境"
            name={['channelConfig', 'appPush', 'ios', 'environment']}
            rules={[{ required: true, message: '请输入推送环境' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>FCM配置</div>
          </InFoTitle>
          <Form.Item
            label="是否启用"
            name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'enabled']}
            rules={[{ required: true, message: '请选择是否启用' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item
            label="应用标识"
            name={['channelConfig', 'appPush', 'android', 'packageName']}
            rules={[{ required: true, message: '请输入应用标识' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="firebase项目 ID"
            name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'projectId']}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用 ID" name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'applicationId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="API 密码" name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'apiKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="消息发送者 ID"
            name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'messagingSenderId']}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>鸿蒙推送通知</div>
          </InFoTitle>
          <Form.Item
            label="应用标识"
            name={['channelConfig', 'appPush', 'harmony', 'packageName']}
            rules={[{ required: true, message: '请输入应用标识' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>短信</div>
          </InFoTitle>
          <Form.Item
            label="是否启用"
            name={['channelConfig', 'sms', 'enabled']}
            rules={[{ required: true, message: '请选择是否启用' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">默认签名</div>
              <div className="content">验证码签名</div>
              <div className="password">通知签名</div>
              <div className="env">营销签名</div>
            </TableHeader>
          </Form.Item>
          <Form.Item label="" name={['channelConfig', 'sms', 'signatures']}>
            <Form.List name={['channelConfig', 'sms', 'signatures']}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'default']}>
                        <Input placeholder="默认签名" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'verify']}>
                        <Input placeholder="验证码签名" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'notice']}>
                        <Input placeholder="通知签名" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'marketing']}>
                        <Input placeholder="营销签名" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <MinusCircleOutlined onClick={() => remove(field.name)} />
                    </Space>
                  ))}
                  <Form.Item>
                    <Button type="link" onClick={() => add()} icon={<PlusOutlined />}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="最大长度" name={['channelConfig', 'sms', 'limits', 'maxLength']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="每日限额" name={['channelConfig', 'sms', 'limits', 'dailyLimit']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="每分钟限制" name={['channelConfig', 'sms', 'limits', 'rateLimitPerMinute']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="地区" name={['channelConfig', 'sms', 'region']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>电子邮件</div>
          </InFoTitle>
          <Form.Item
            label="是否启用"
            name={['channelConfig', 'email', 'enabled']}
            rules={[{ required: true, message: '请选择是否启用' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>

          <Form.Item
            label="服务器地址"
            name={['channelConfig', 'email', 'smtp', 'host']}
            rules={[{ required: true, message: '请输入服务器地址' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="端口号"
            name={['channelConfig', 'email', 'smtp', 'port']}
            rules={[{ required: true, message: '请输入端口号' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="是否使用安全链接"
            name={['channelConfig', 'email', 'smtp', 'secure']}
            rules={[{ required: true, message: '请输入安全链接' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="用户名" name={['channelConfig', 'email', 'smtp', 'username']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="密码" name={['channelConfig', 'email', 'smtp', 'password']}>
            <Input.Password placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="发件人邮箱"
            name={['channelConfig', 'email', 'sender', 'email']}
            rules={[
              { required: true, message: '请输入发件人邮箱' },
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
          <Form.Item label="发件人名称" name={['channelConfig', 'email', 'sender', 'name']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="模版 ID 映射" name={['channelConfig', 'email', 'templates']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="最大附件大小" name={['channelConfig', 'email', 'limits', 'maxAttachmentSize']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="每日发送限制" name={['channelConfig', 'email', 'limits', 'dailyLimit']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="最大收件人数" name={['channelConfig', 'email', 'limits', 'maxRecipients']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>应用内消息</div>
          </InFoTitle>
          <Form.Item
            label="是否启用"
            name={['channelConfig', 'inbox', 'enabled']}
            rules={[{ required: true, message: '请选择是否启用' }]}
          >
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>

          <Form.Item label="默认图标" name={['channelConfig', 'inbox', 'defaultIcon']}>
            <CommonUploader dir="push/privider" maxFiles={1} />
          </Form.Item>
          <Form.Item label="默认操作" name={['channelConfig', 'inbox', 'defaultAction']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="最大保留天数" name={['channelConfig', 'inbox', 'maxRetention']}>
            <InputNumber placeholder="请输入" min={1} />
          </Form.Item>
          <Form.Item label="是否显示角标" name={['channelConfig', 'inbox', 'badgeEnabled']}>
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>联系信息</div>
          </InFoTitle>
          <Form.Item label="联系人" name={['contact', 'name']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="电话"
            name={['contact', 'phone']}
            rules={[
              {
                pattern: /^1[3-9]\d{9}$/,
                message: '请输入有效的手机号码',
              },
            ]}
          >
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
          <Divider></Divider>
          <InFoTitle>
            <div>配额信息</div>
          </InFoTitle>
          <Form.Item label="">
            <TableHeader>
              <div className="type">渠道</div>
              <div className="content">限额</div>
              <div className="password">已使用</div>
              <div className="env">重置周期</div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['quotas']} rules={[{ required: true }]}>
            <Form.List name={['quotas']}>
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'channel']}>
                        <Input placeholder="渠道" allowClear style={{ width: 200 }} disabled />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'limit']}
                        rules={[{ required: true, message: '请输入限额' }]}
                      >
                        <InputNumber placeholder="请输入" min={1} style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'used']}
                        rules={[{ required: true, message: '请输入已使用' }]}
                      >
                        <InputNumber placeholder="请输入" min={1} style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'reset']}
                        rules={[{ required: true, message: '请选择重置周期' }]}
                      >
                        <ResetSelect placeholder="请选择" allowClear style={{ width: 200 }} />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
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
const TableHeader = styled.div`
    width: 830px;
    display: flex;
    background-color: #f0f0f0;
    padding: 4px 10px;
    justify-content: space-around;
  }
`;
const InFoTitle = styled.div`
    width: 800px;
    display: flex;
    padding: 4px 10px;
    margin: 50px 0 20px;
    justify-content: center;
    font-weight: bold;
  }
`;
const Divider = styled.div`
  border: 1px solid #ccc;
  width: 100%;
  position: absolute;
  right: 0;
`;
