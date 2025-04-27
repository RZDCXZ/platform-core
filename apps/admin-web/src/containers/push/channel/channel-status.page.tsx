import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import { Channel, ChannelStatusSelect, getChannel, updateChannel, UpdateChannelDto } from 'src/features/push/channel';
import { apiErrorMap } from 'src/features/push/project';
import { ApiError, passPushApiErrors } from 'src/services';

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
const ChannelStatus = () => {
  const navigate = useNavigate();
  const params = useParams();

  const [data, setData] = useState<Channel>();

  const [loading, setLoading] = useState<boolean>(false);
  const getChannelsDetail = async () => {
    setLoading(true);
    const res = await getChannel(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getChannelsDetail();
  }, []);

  const onSuccess = () => {
    message.success('修改成功');

    navigate(`/push/channels/${params.id}/info`, { replace: true });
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

  const handleFinished = async (values: UpdateChannelDto) => {
    try {
      await updateChannel(params.id, { ...values });
      onSuccess();
    } catch (error) {
      onFailure(error as ApiError);
    }
  };
  const [form] = Form.useForm();

  if (loading || !data) return <Spin />;
  const initialValue = { ...data };
  return (
    <>
      <Header>
        <div className="title">修改状态</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          initialValues={initialValue}
          onFinish={handleFinished}
          form={form}
        >
          <Form.Item label="状态" name="status">
            <ChannelStatusSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="状态描述信息" name="statusMessage">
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
                onClick={() => {
                  navigate(`/push/channels/${params.id}/info`, { replace: true });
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
export default ChannelStatus;
