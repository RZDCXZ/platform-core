import { App, Button, DatePicker, Form, Input, Space, Spin } from 'antd';
import { isMongoId } from 'class-validator';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { apiErrorMap, createMessage, getMessage, Message, updateMessage } from 'src/features/push/message';
import { ProjectSelect } from 'src/features/push/project';
import { ApiError, passPushApiErrors } from 'src/services';

import MessageChannelsForm from './message.channels.form';
import MessageSendModal from './message.sendModal';

const MessageEditor: React.FC = () => {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [data, setData] = useState<Message>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const getMessagesDetail = async () => {
    setLoading(true);
    const res = await getMessage(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getMessagesDetail();
  }, []);
  const onSuccess = (publish?: boolean) => {
    message.success(publish ? '发布成功' : isEdit ? '编辑成功' : '创建成功');
    if (isEdit) {
      navigate(`/push/messages/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/messages', { replace: true });
    }
  };

  // show modal
  const showSendModal = async () => {
    try {
      // Validate all fields before showing the modal
      await form.validateFields();
      // Additional validation for channelConfig
      const values = form.getFieldsValue();
      if (!values.channelConfig || values.channelConfig.length === 0) {
        message.error('请至少添加一个渠道类型');
        return;
      }
      setIsModalVisible(true);
    } catch (error) {
      // Errors will be shown in the form fields automatically
    }
  };

  const handleOk = async () => {
    await handleFinished(form.getFieldsValue(), true);
    setIsModalVisible(false);
  };

  // 取消按钮回调
  const handleCancel = () => {
    setIsModalVisible(false); // 关闭弹窗
  };

  // Extract error handling helpers
  const setFieldError = (fieldPath: string | string[], errorMessage: string) => {
    const fieldName = Array.isArray(fieldPath) ? fieldPath : fieldPath.includes('.') ? fieldPath.split('.') : fieldPath;
    form.setFields([{ name: fieldName, errors: [errorMessage] }]);
  };

  const showGlobalError = (errorMessage: string) => {
    message.error(errorMessage);
  };

  const parseFieldPath = (key: string): string[] => {
    // Handle array notation like channelConfig[0].signatureId
    return key.replace(/\[(\d+)\]/g, '.$1').split('.');
  };

  const handleChannelConfigError = (key: string, errorMessage: string) => {
    if (key.includes('[') && key.includes(']')) {
      const fieldPath = parseFieldPath(key);
      setFieldError(fieldPath, errorMessage);
    } else {
      showGlobalError(`Channel configuration error: ${errorMessage}`);
    }
  };

  const handleFieldError = (key: string, errorMessage: string) => {
    const fieldPath = parseFieldPath(key);
    setFieldError(fieldPath, errorMessage || 'Validation failed');
  };

  const onFailure = (err: ApiError) => {
    const ne = passPushApiErrors(err, apiErrorMap);
    if (!ne.keys) {
      // No specific field errors, show general error
      const errorMessage = (ne.message as string) || err.message || 'Operation failed, please try again';
      showGlobalError(errorMessage);
      return;
    }
    // Process specific field errors
    ne.keys.forEach((key) => {
      const errorMessage = ne.message[key] || err.message;
      if (key.startsWith('channelConfig')) {
        handleChannelConfigError(key, errorMessage);
      } else if (key === 'general') {
        showGlobalError(ne.message[key]);
        handleFieldError(key, errorMessage);
      } else {
        showGlobalError(ne.message[key]);
      }
    });
  };

  const handleFinished = async (values: any, publish?: boolean) => {
    let channelConfig: any[] = [];
    const { channelConfig: originalContents, recipient, ...rest } = values;

    if (originalContents) {
      channelConfig = originalContents
        .map((content) => {
          if (!content || !content.channelType || !content.language) return null;
          const { channelType, language, ...config } = content;
          return {
            channelType,
            language,
            ...config,
          };
        })
        .filter(Boolean);
    }

    const processedValues = {
      ...rest,
      publish: publish,
      tags: isArray(values.tags) ? values.tags : values.tags ? values.tags.split(',') : [],
      recipient: isArray(values.recipient) ? values.recipient : values.recipient ? values.recipient.split(',') : [],
      channelConfig,
    };

    if (!channelConfig || channelConfig.length === 0) {
      message.error('请至少添加一个渠道类型');
      return;
    }
    if (isEdit) {
      try {
        await updateMessage(params.id, { ...processedValues, publish });
        onSuccess(publish);
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      setLoading(true);
      try {
        await createMessage({ ...processedValues, publish, status: 'DRAFT' });
        onSuccess(publish);
      } catch (error) {
        onFailure(error as ApiError);
      } finally {
        setLoading(false);
      }
    }
  };
  const [form] = Form.useForm();
  if (isEdit) {
    if (loading || !data) return <Spin />;
  }

  const initialValue = isEdit
    ? {
        ...data,
        tags: data.tags ? data.tags.join(',') : undefined,
        scheduledAt: data.scheduledAt ? dayjs(data.scheduledAt) : undefined,
        expiresAt: dayjs(data.expiresAt),
        channelConfig: data.channelConfig?.map((item: any) => {
          // 根据渠道类型返回不同的配置结构
          const baseConfig = {
            channelType: item.channelType,
            language: item.language || 'zh', // 默认语言为中文
          };

          switch (item.channelType) {
            case 'SMS':
            case 'MKTSMS':
              return {
                ...baseConfig,
                signatureId: item.signatureId,
                smsTemplateId: item.smsTemplateId,
              };
            case 'EMAIL':
            case 'MKTEMAIL':
              return {
                ...baseConfig,
                title: item.title,
                content: item.content,
                attachments: item.attachments,
                fromName: item.fromName,
                replyTo: item.replyTo,
              };
            case 'APPPUSH':
              return {
                ...baseConfig,
                title: item.title,
                content: item.content,
                badge: item.badge,
                action: item.action,
                actionContent: item.actionContent,
              };
            case 'INSITE':
              return {
                ...baseConfig,
                title: item.title,
                content: item.content,
                html: item.html,
                markdown: item.markdown,
                action: item.action,
                actionContent: item.actionContent,
              };
            default:
              return baseConfig;
          }
        }),
        projectId: data.project.id,
        recipient: data.recipient ? data.recipient.join(',') : undefined,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑消息' : '创建消息'}</div>
      </Header>
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="off"
          onFinish={(values) => handleFinished(values, false)}
          initialValues={initialValue}
        >
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="标题" name="title" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="消息标签" name="tags">
            <Input
              placeholder="请输入,允许输入多个,以英文逗号分割"
              onChange={() => form.setFields([{ name: ['tags'], errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="计划发送时间" name="scheduledAt">
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="过期时间" name="expiresAt" rules={[{ required: true, message: '请选择过期时间' }]}>
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="收件人"
            name="recipient"
            normalize={
              (value) =>
                value
                  ?.split(',') // 按逗号分割
                  .map((id) => id.trim()) // 对每个ID去除两端空格
                  .join(',') || '' // 重新拼接为字符串
            }
            rules={[
              {
                validator: (_, value) => {
                  if (!value || value.trim() === '') {
                    return Promise.resolve();
                  }
                  // 处理输入值
                  const ids = value
                    .split(',')
                    .map((id) => id.trim())
                    .filter((id) => id !== ''); // 过滤掉空值

                  // 检查每个ID是否符合MongoId格式
                  const invalidIds = ids.filter((id) => !isMongoId(id));

                  if (invalidIds.length > 0) {
                    return Promise.reject(`以下ID格式无效: ${invalidIds.join(', ')}`);
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input.TextArea
              placeholder="请输入收件人ID,允许输入多个,以英文逗号分割。若不填写，视为发给所有人。"
              onChange={() => form.setFields([{ name: ['recipient'], errors: null }])}
              allowClear
              rows={4}
            />
          </Form.Item>
          <MessageChannelsForm form={form} />

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space size="middle">
              <Button type="primary" loading={loading} onClick={showSendModal}>
                保存并发布
              </Button>
              <Button type="default" htmlType="submit" loading={loading}>
                保存草稿
              </Button>
            </Space>
            <div>
              <MessageSendModal
                isModalVisible={isModalVisible}
                onOk={() => handleOk()}
                onCancel={handleCancel}
                messageTitle={form.getFieldValue('title')}
                sendTime={dayjs(form.getFieldValue('scheduledAt'))?.format('YYYY-MM-DD  HH:mm:ss').toString()}
              />
            </div>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
};

export default MessageEditor;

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
`;
