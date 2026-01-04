import { Button, Form, Input, message, Space } from "antd";
import { useNavigate } from "react-router-dom";
import { styled } from "styled-components";

import { pal, passPalApiErrors } from "src/services";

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

export default function RebuildAccessPolicyPage() {
  const [form] = Form.useForm();
  const nav = useNavigate();

  const handleFinished = async (values) => {
    pal
      .rebuildAccessPoliciesFromUFT({
        body: {
          uid: values.uid,
        },
      })
      .then((res) => {
        message.success("同步小塑像访问策略" + res.data.count + "条");
        nav(`/pal/access-policy`);
      })
      .catch((err) => {
        const ne = passPalApiErrors(err.response.data, {});
        if (ne.keys) {
          ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
        } else {
          message.error(ne.message as string);
        }
      });
  };

  return (
    <>
      <Header>
        <div className="title">同步小塑像访问策略</div>
      </Header>
      <Body>
        <Form
          form={form}
          onFinish={handleFinished}
          style={{ width: 600 }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="用户 ID" name="uid" rules={[{ required: true, message: "请输入用户 ID" }]}>
            <Input placeholder="请输入" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
            <Space>
              <Button type="primary" htmlType="submit">
                同步
              </Button>
              <Button type="default" onClick={() => nav(-1)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
}
