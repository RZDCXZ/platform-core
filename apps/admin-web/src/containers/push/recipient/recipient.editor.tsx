import { Button, DatePicker, Form, Input, message, Space, Spin } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { ProjectSelect } from 'src/features/push/project';
import { apiErrorMap, createRecipient, getRecipient, Recipient, updateRecipient } from 'src/features/push/recipient';
import { ApiError, passPushApiErrors } from 'src/services';

const RecipientEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<Recipient>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const getRecipientDetail = async () => {
    setLoading(true);
    const res = await getRecipient(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getRecipientDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/push/recipients/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/recipients', { replace: true });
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
  const handleFinished = async (values) => {
    const processedValues = {
      ...values,
    };
    if (isEdit) {
      try {
        await updateRecipient(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createRecipient({ ...processedValues });
        onSuccess();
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
        projectId: data?.project?.id,
        preferences: {
          notification: {
            doNotDisturbStart: data.preferences.notification.doNotDisturbStart
              ? dayjs(data.preferences.notification.doNotDisturbStart)
              : undefined,
            doNotDisturbEnd: data.preferences.notification.doNotDisturbEnd
              ? dayjs(data.preferences.notification.doNotDisturbEnd)
              : undefined,
            doNotDisturbTimeZone: data.preferences.notification.doNotDisturbTimeZone,
          },
        },
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑收件人' : '创建收件人'}</div>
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
          <Form.Item label="用户 ID" name="userId" rules={[{ required: true, message: '请输入用户 ID' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="电子邮箱"
            name="email"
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
          <Form.Item label="手机号码" name="phone">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="主要语言" name="language">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="勿扰开始时间" name={['preferences', 'notification', 'doNotDisturbStart']}>
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="勿扰结束时间" name={['preferences', 'notification', 'doNotDisturbEnd']}>
            <DatePicker showTime placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="勿扰时区" name={['preferences', 'notification', 'doNotDisturbTimeZone']}>
            <Input placeholder="请输入" allowClear />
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
                    navigate(`/push/recipients/${params.id}/info`, { replace: true });
                  } else {
                    navigate('/push/recipients', { replace: true });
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

export default RecipientEditor;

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
