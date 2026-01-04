import { Button, Form, message, Space, Spin } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import {
  DigitalContentDraft,
  DigitalContentDraftStatus,
  DigitalContentDraftStatusSelect,
  getDigitalContentDraft,
  updateDigitalContentDraftStatus,
} from "src/features/digital-content-draft";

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

function DigitalContentDraftChangeStatusPage() {
  const { id } = useParams();
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [digitalContentDraft, setDigitalContentDraft] = useState<DigitalContentDraft | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getDigitalContentDraft(id);
        setDigitalContentDraft(data);
      } catch (error) {
        console.error("Failed to fetch digital content draft:", error);
        message.error("Failed to load data");
      } finally {
        setDataLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleFinished = async (values: { status: DigitalContentDraftStatus }) => {
    if (!digitalContentDraft) return;

    try {
      setLoading(true);
      await updateDigitalContentDraftStatus(digitalContentDraft.id, values.status);
      message.success("修改成功");
      navigate(`/portal/digital-content-draft/${digitalContentDraft.id}/info`, { replace: true });
    } catch (error) {
      console.error("Failed to update status:", error);
      message.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (!digitalContentDraft) return;
    navigate(`/portal/digital-content-draft/${digitalContentDraft.id}/info`, { replace: true });
  };

  if (dataLoading) {
    return <Spin style={{ display: "flex", justifyContent: "center", marginTop: 100 }} />;
  }

  if (!digitalContentDraft) {
    return <div>数据加载失败</div>;
  }

  return (
    <>
      <Header>
        <div className="title">修改审评状态</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          initialValues={{ status: digitalContentDraft.status }}
          onFinish={handleFinished}
          form={form}
        >
          <Form.Item label="审评状态" name="status" required>
            <DigitalContentDraftStatusSelect placeholder="请选择" mode="single" />
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>
              <Button disabled={loading} type="default" onClick={handleCancel}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
}

export default DigitalContentDraftChangeStatusPage;
