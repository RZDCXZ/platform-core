import { Button, Form, Input, message, Space } from "antd";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import { useApi } from "src/lib/react-api";
import { ApiError, pal, passPalApiErrors } from "src/services";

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

export default function UserFigurineTokenTransferPage() {
  const [form] = Form.useForm();
  const nav = useNavigate();
  const { id: uftId } = useParams();
  const [errorMessage, setErrorMessage] = useState("");

  const onSuccess = () => {
    message.success("UFT 转移成功");
    // 清空表单
    form.resetFields();
    nav(`/pal/toys/user-figurine-tokens/${uftId}/info`);
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, {});
    setErrorMessage(ne?.message[ne?.keys?.[0]] || ne?.message || "UFT 转移失败");
  };

  const [{ loading }, transferUserFigurineToken] = useApi(pal.transferUserFigurineToken, { onSuccess, onFailure });

  const handleFinished = async (values) => {
    try {
      await transferUserFigurineToken({
        userFigurineTokenId: uftId,
        body: {
          palId: values.palId,
        },
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <Header>
        <div className="title">UFT 转移</div>
      </Header>
      <Body>
        <Form
          form={form}
          onFinish={handleFinished}
          style={{ width: 600 }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="转移目标用户 Pal ID" name="palId" rules={[{ required: true, message: "请输入 Pal ID" }]}>
            <Input placeholder="请输入" onChange={() => setErrorMessage("")} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} disabled={!!errorMessage}>
                保存
              </Button>
              <Button type="default" onClick={() => nav(-1)}>
                取消
              </Button>
            </Space>
          </Form.Item>
          {errorMessage && (
            <Form.Item wrapperCol={{ offset: 6, span: 18 }} style={{ marginTop: "-20px" }}>
              <span style={{ color: "red" }}>转移失败。错误反馈：{errorMessage}</span>
            </Form.Item>
          )}
        </Form>
      </Body>
    </>
  );
}
