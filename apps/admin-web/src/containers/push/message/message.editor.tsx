import { Button, DatePicker, Form, Input, message, Space, Spin } from 'antd';
import dayjs from 'dayjs';
import { isArray } from 'lodash';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import {
  apiErrorMap,
  createMessage,
  getMessage,
  Message,
  MessageContent,
  RecipientInput,
  toMessageChannelFields,
  updateMessage,
} from 'src/features/push/message';
import { ProjectSelect } from 'src/features/push/project';
import { ApiError, passPushApiErrors } from 'src/services';

import MessageChannelsForm from './message.channels.form';
import MessageSendModal from './message.sendModal';

const MessageEditor: React.FC = () => {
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
  const showSendModal = () => {
    setIsModalVisible(true);
  };

  const handleOk = async () => {
    await handleFinished(form.getFieldsValue(), true);
    setIsModalVisible(false);
  };

  // 取消按钮回调
  const handleCancel = () => {
    setIsModalVisible(false); // 关闭弹窗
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

  const handleFinished = async (values: any, publish?: boolean) => {
    let contents: MessageContent = {};
    const { contents: originalContents, recipients, ...rest } = values;

    if (originalContents) {
      originalContents.forEach((content) => {
        if (!content || !content.channelType) return;
        const { channelType, channel, ...rest } = content;
        const c = { ...rest };
        contents = {
          ...contents,
          ...{ [toMessageChannelFields(channelType)]: c },
        };
      });
    }

    const processedValues = {
      ...rest,
      tags: isArray(values.tags) ? values.tags : values.tags ? values.tags.split(',') : [],
      ...(contents && { contents }),
      ...(recipients &&
        recipients.userIds && {
          recipients: { userIds: isArray(recipients.userIds) ? recipients.userIds : recipients.userIds.split(',') },
        }),
    };
    if (isEdit) {
      try {
        await updateMessage(params.id, { ...processedValues, publish });
        onSuccess(publish);
      } catch (error) {
        console.log('onFailure', error);
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createMessage({ ...processedValues, publish, status: 'DRAFT' });
        onSuccess(publish);
      } catch (error) {
        onFailure(error as ApiError);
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
        tags: data.tags.join(','),
        scheduledAt: dayjs(data.scheduledAt),
        expiresAt: dayjs(data.expiresAt),
        // contents: Object.entries(data.contents ?? {})?.map(([key, values]) => ({
        //   ...values,
        //   channelType: toMessageChannel(key),
        //   channelId: values.channel.id,
        // })),
        // projectId: data.project.id,
        recipients: data.recipient ? { userIds: data.recipient } : undefined,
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
          onFinish={(values) => handleFinished(values)}
          initialValues={initialValue}
        >
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="消息标签" name="tags">
            <Input
              placeholder="请输入,允许输入多个,以英文逗号分割"
              onChange={() => form.setFields([{ name: ['tags'], errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="标题" name="title" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="计划发送时间" name="scheduledAt">
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="过期时间" name="expiresAt" rules={[{ required: true, message: '请选择过期时间' }]}>
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="收件人" name="recipients">
            <RecipientInput form={form} />
          </Form.Item>
          <MessageChannelsForm form={form} />

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space size="middle">
              <Button type="default" loading={loading} onClick={showSendModal}>
                发布
              </Button>
              <Button type="default" htmlType="submit" loading={loading}>
                保存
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
