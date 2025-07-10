import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import {
  DigitalContentDraft,
  digitalContentDraftApiErrorMap,
  getDigitalContentDraft,
  updateAssignTo,
} from 'src/features/digital-content-draft';
import { ApiError, passPortalApiErrors } from 'src/services';

export default function EditAssignee() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [data, setData] = useState<DigitalContentDraft>();
  const [loading, setLoading] = useState<boolean>(false);

  const getDigitalContentDraftDetail = async () => {
    setLoading(true);
    const res = await getDigitalContentDraft(id);
    setData(res);
    setLoading(false);
  };

  useEffect(() => {
    getDigitalContentDraftDetail();
  }, []);

  const onSuccess = () => {
    message.success('修改评审人成功');
    navigate(`/portal/digital-content-draft/${id}`, { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPortalApiErrors(err, digitalContentDraftApiErrorMap);
    console.log(err);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const handleFinished = async (value) => {
    try {
      await updateAssignTo(id, value);
      onSuccess();
    } catch (error) {
      onFailure(error as ApiError);
    }
  };
  const [form] = useForm();

  const initialValue = {
    assignTo: data?.assignTo ?? '',
  };

  if (loading || !data) return <Spin />;
  return (
    <div>
      <Header>
        <div className="title">修改评审人</div>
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
          <Form.Item label="评审人 ID" name="assignTo" rules={[{ required: true, message: '请输入评审人 ID' }]}>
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
                  navigate(`/portal/digital-content-draft/${id}`, { replace: true });
                }}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </div>
  );
}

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
