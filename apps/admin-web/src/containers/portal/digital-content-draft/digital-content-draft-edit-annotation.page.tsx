import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useForm } from 'antd/es/form/Form';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import {
  DigitalContentDraft,
  getDigitalContentDraft,
  updateDigitalContentDraft,
} from 'src/features/digital-content-draft';

export default function EditAnnotation() {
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

  const handleFinished = async (value) => {
    await updateDigitalContentDraft(id, value);
    message.success('修改备注成功');
    navigate(`/portal/digital-content-draft/${id}`, { replace: true });
  };
  const [form] = useForm();

  const initialValue = {
    annotation: data?.annotation ?? '',
  };

  if (loading || !data) return <Spin />;
  return (
    <div>
      <Header>
        <div className="title">编辑备注</div>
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
          <Form.Item label="备注" name="annotation">
            <Input.TextArea placeholder="请输入" rows={10} />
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
