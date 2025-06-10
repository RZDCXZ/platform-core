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
    }
  }, []);

  useEffect(() => {
    if (isEdit && data) {
      const quotasArray = channelUiList.map((channel) => {
        const channelData = data?.quotas && data?.quotas[channel.value];
        return {
          channel: channel.text,
          limit: channelData?.limit || null,
          used: channelData?.used || null,
          reset: channelData?.reset || null,
        };
      });
      // const smsLimit = data?.channelConfig?.sms?.limits ? [data.channelConfig.sms.limits] : [{}];
      // const emailSmtp = data?.channelConfig?.email?.smtp ? [data.channelConfig.email.smtp] : [{}];
      // const emailSender = data?.channelConfig?.email?.sender ? [data.channelConfig.email.sender] : [{}];
      // const emailLimit = data?.channelConfig?.email?.limits ? [data.channelConfig.email.limits] : [{}];
      // form.setFieldsValue({
      //   quotas: quotasArray,
      //   channelConfig: {
      //     sms: { limits: smsLimit },
      //     email: { smtp: emailSmtp, sender: emailSender, limits: emailLimit },
      //   },
      // });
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
          ...values.channelConfig?.email,
          smtp: {
            ...values.channelConfig?.email?.smtp[0],
            port: Number(values.channelConfig?.email?.smtp?.[0]?.port) || null,
          },
          sender: {
            ...values.channelConfig?.email?.sender?.[0],
          },
          limits: {
            ...values.channelConfig?.email?.limits?.[0],
            maxAttachmentSize: Number(values.channelConfig?.email?.limits?.[0]?.maxAttachmentSize) || null,
          },
        },
        sms: {
          ...values.channelConfig?.sms,
          limits: values.channelConfig?.sms?.limits?.[0],
        },
      },
      quotas: values.quotas?.reduce((acc, quota) => {
        const channel = channelUiList.find((item) => item.text === quota.channel)?.value;
        if (channel) {
          acc[channel] = {
            limit: quota.limit,
            used: quota.used,
            reset: quota.reset,
          };
        }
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
    : {
        quotas: channelUiList.map((channel) => ({
          channel: channel.text,
          limit: null,
          used: null,
          reset: null,
        })),
        channelConfig: {
          sms: {
            limits: [
              {
                maxLength: null,
                dailyLimit: null,
                rateLimitPerMinute: null,
              },
            ],
          },
          email: {
            smtp: [{ host: null, port: null, secure: null, username: null, password: null }],
            sender: [{ email: null, name: null }],
            limits: [{ maxAttachmentSize: null, dailyLimit: null, maxRecipients: null }],
          },
        },
      };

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
          <Form.Item label="应用密钥 Key" name={['auth', 'appKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用密钥 Secret" name={['auth', 'appSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用 ID" name={['auth', 'appId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="主密钥" name={['auth', 'masterSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问密钥 ID" name={['auth', 'accessKeyId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问密钥 Secret" name={['auth', 'accessKeySecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="服务器密钥" name={['auth', 'serverKey']}>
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
          <Form.Item label="" name={['auth', 'certificates']}>
            <Form.List name={['auth', 'certificates']}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'type']}>
                        <Input placeholder="证书类型" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'content']}>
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
            <div>渠道: 推送通知</div>
          </InFoTitle>
          <Form.Item label="是否启用" name={['channelConfig', 'appPush', 'enable']}>
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="默认优先级" name={['channelConfig', 'appPush', 'strategy', 'defaultPriority']}>
            <InputNumber placeholder="请输入" min={0} />
          </Form.Item>
          <Form.Item label="消息生存时间（秒）" name={['channelConfig', 'appPush', 'strategy', 'timeToLive']}>
            <InputNumber placeholder="请输入" min={0} />
          </Form.Item>
          <Form.Item label="最大缓存消息数" name={['channelConfig', 'appPush', 'strategy', 'maxCacheSize']}>
            <InputNumber placeholder="请输入" min={0} />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: IOS推送配置</div>
          </InFoTitle>
          <Form.Item label="应用包名" name={['channelConfig', 'appPush', 'ios', 'bundleId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="APNs推送证书" name={['channelConfig', 'appPush', 'ios', 'apnsCertificate']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="证书密码" name={['channelConfig', 'appPush', 'ios', 'certificatePassword']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="推送环境" name={['channelConfig', 'appPush', 'ios', 'environment']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: Android推送配置</div>
          </InFoTitle>
          <Form.Item label="应用包名" name={['channelConfig', 'appPush', 'android', 'packageName']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: FCM配置</div>
          </InFoTitle>
          <Form.Item label="是否启用" name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'enabled']}>
            <BooleanSelect placeholder="请选择" allowClear />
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
          <Form.Item label="API 密钥" name={['channelConfig', 'appPush', 'android', 'vendors', 'fcm', 'apiKey']}>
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
            <div>渠道: 鸿蒙推送配置</div>
          </InFoTitle>
          <Form.Item label="应用包名" name={['channelConfig', 'appPush', 'harmony', 'packageName']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: 短信</div>
          </InFoTitle>
          <Form.Item label="是否启用" name={['channelConfig', 'sms', 'enabled']}>
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="签名配置" name={['channelConfig', 'sms', 'signatures']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">最大长度</div>
              <div className="content">每日限额</div>
              <div className="password">每分钟限制</div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['channelConfig', 'sms', 'limits']}>
            <Form.List name={['channelConfig', 'sms', 'limits']}>
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'maxLength']}>
                        <InputNumber placeholder="最大长度" min={0} style={{ width: 275 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'dailyLimit']}>
                        <InputNumber placeholder="每日限额" min={0} style={{ width: 275 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'rateLimitPerMinute']}>
                        <InputNumber placeholder="每分钟限制" min={0} style={{ width: 275 }} />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="地区" name={['channelConfig', 'sms', 'region']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: 电子邮件</div>
          </InFoTitle>
          <Form.Item label="是否启用" name={['channelConfig', 'email', 'enabled']}>
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">服务器地址</div>
              <div className="content">端口号</div>
              <div className="password">是否使用安全链接</div>
              <div className="password">用户名</div>
              <div className="password">密码</div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['channelConfig', 'email', 'smtp']}>
            <Form.List name={['channelConfig', 'email', 'smtp']}>
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'host']}>
                        <Input placeholder="服务器地址" style={{ width: 160 }} allowClear />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'port']}
                        rules={[
                          {
                            pattern: /^\d*$/,
                            message: '请输入数字',
                          },
                        ]}
                      >
                        <Input placeholder="端口号" style={{ width: 160 }} allowClear />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'secure']}>
                        <BooleanSelect placeholder="是否使用安全链接" style={{ width: 160 }} allowClear />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'username']}>
                        <Input placeholder="用户名" style={{ width: 160 }} allowClear />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'password']}>
                        <Input.Password placeholder="密码" style={{ width: 160 }} allowClear />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">发件人邮箱</div>
              <div className="content">发件人名称</div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['channelConfig', 'email', 'sender']}>
            <Form.List name={['channelConfig', 'email', 'sender']}>
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item {...field} name={[field.name, 'email']}>
                        <Input placeholder="发件人邮箱" style={{ width: 400 }} allowClear />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'name']}>
                        <Input placeholder="发件人名称" style={{ width: 400 }} allowClear />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>
          <Form.Item label="模版 ID 映射" name={['channelConfig', 'email', 'templates']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">最大附件大小（MB）</div>
              <div className="content">每日发送限制</div>
              <div className="content">最大收件人数</div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['channelConfig', 'email', 'limits']}>
            <Form.List name={['channelConfig', 'email', 'limits']}>
              {(fields) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item
                        {...field}
                        name={[field.name, 'maxAttachmentSize']}
                        rules={[
                          {
                            pattern: /^\d*$/,
                            message: '请输入数字',
                          },
                        ]}
                      >
                        <Input placeholder="最大附件大小（MB）" style={{ width: 275 }} allowClear />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'dailyLimit']}>
                        <InputNumber placeholder="每日发送限制" style={{ width: 275 }} min={0} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'maxRecipients']}>
                        <InputNumber placeholder="最大收件人数" style={{ width: 275 }} min={0} />
                      </Form.Item>
                    </Space>
                  ))}
                </>
              )}
            </Form.List>
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>渠道: 应用内消息</div>
          </InFoTitle>
          <Form.Item label="是否启用" name={['channelConfig', 'inbox', 'enabled']}>
            <BooleanSelect placeholder="请选择" allowClear />
          </Form.Item>

          <Form.Item label="默认图标" name={['channelConfig', 'inbox', 'defaultIcon']}>
            <CommonUploader dir="push/privider" maxFiles={1} />
          </Form.Item>
          <Form.Item label="默认操作" name={['channelConfig', 'inbox', 'defaultAction']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="最大保留天数" name={['channelConfig', 'inbox', 'maxRetention']}>
            <InputNumber placeholder="请输入" min={0} />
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
              <div className="content">
                <span style={{ color: '#f54000', fontSize: '18px' }}>*</span> 限额
              </div>
              <div className="password">
                <span style={{ color: '#f54000', fontSize: '18px' }}>*</span> 已使用
              </div>
              <div className="env">
                <span style={{ color: '#f54000', fontSize: '18px' }}>*</span> 重置周期
              </div>
            </TableHeader>
          </Form.Item>
          <Form.Item name={['quotas']}>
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
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const used = getFieldValue(['quotas', field.name, 'used']);
                              const reset = getFieldValue(['quotas', field.name, 'reset']);

                              const hasAnyValue = [value, used, reset].some((v) => v);

                              if (hasAnyValue && !value) {
                                return Promise.reject(new Error('请输入限额'));
                              }

                              return Promise.resolve();
                            },
                          }),
                        ]}
                      >
                        <InputNumber placeholder="请输入" min={0} style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'used']}
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const limit = getFieldValue(['quotas', field.name, 'limit']);
                              const reset = getFieldValue(['quotas', field.name, 'reset']);

                              const hasAnyValue = [value, limit, reset].some((v) => v);

                              if (hasAnyValue && !value) {
                                return Promise.reject(new Error('请输入已使用'));
                              }

                              return Promise.resolve();
                            },
                          }),
                        ]}
                      >
                        <InputNumber placeholder="请输入" min={0} style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'reset']}
                        rules={[
                          ({ getFieldValue }) => ({
                            validator(_, value) {
                              const limit = getFieldValue(['quotas', field.name, 'limit']);
                              const used = getFieldValue(['quotas', field.name, 'used']);

                              const hasAnyValue = [value, limit, used].some((v) => v);

                              if (hasAnyValue && !value) {
                                return Promise.reject(new Error('请选择重置周期'));
                              }

                              return Promise.resolve();
                            },
                          }),
                        ]}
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
