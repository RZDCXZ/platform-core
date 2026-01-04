import { Button, Card, Form, Input, message } from "antd";
import React from "react";
import { useNavigate } from "react-router-dom";

import { UserApiErrorMap } from "src/features/admin-user";
import { useApi } from "src/lib/react-api";
import { auth, logout, passPalApiErrors } from "src/services";

const ChangePasswordPage: React.FC = () => {
  interface UpdatePasswordProps {
    oldPassword?: string;
    newPassword?: string;
  }

  const navigate = useNavigate();

  const onSuccess = () => {
    message.success("您已成功设置新密码，请重新登录", 3, () => {
      logout();
      navigate("/login");
    });
  };

  const onFailure = (errorInfo: any) => {
    const ne = passPalApiErrors(errorInfo, UserApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key as any, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [form] = Form.useForm<UpdatePasswordProps>();
  const [updateState, updatePassword] = useApi(auth.updateMyPassword, { onSuccess, onFailure });

  const handleSubmit = (values: UpdatePasswordProps) => {
    updatePassword({ body: { oldPassword: values.oldPassword, newPassword: values.newPassword } });
  };

  return (
    <Card title="修改密码">
      <Form name="change-password" labelCol={{ span: 6 }} wrapperCol={{ span: 10 }} autoComplete="off" form={form}>
        <Form.Item<UpdatePasswordProps> label="原密码：" name="oldPassword">
          <Input.Password placeholder="请输入原密码" autoComplete="off" />
        </Form.Item>

        <Form.Item
          label="新密码"
          name="newPassword"
          dependencies={["checkPassword"]}
          rules={[
            { required: true, message: "请填写密码" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!getFieldValue("checkPassword")) {
                  return Promise.resolve();
                }
                if (getFieldValue("checkPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("两次输入的密码不一致,请重新输入"));
              },
            }),
          ]}
        >
          <Input.Password placeholder="填写密码" autoComplete="off" />
        </Form.Item>
        <Form.Item
          label="新密码确认"
          name="checkPassword"
          dependencies={["oldPassword"]}
          rules={[
            { required: true, message: "请再次输入密码" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!getFieldValue("oldPassword")) {
                  return Promise.resolve();
                }
                if (getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("两次输入的密码不一致,请重新输入"));
              },
            }),
          ]}
        >
          <Input.Password placeholder="请再次输入密码" autoComplete="off" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Button loading={updateState.loading} onClick={() => handleSubmit(form.getFieldsValue())} type="primary">
            提 交
          </Button>
          <Button type="default" style={{ margin: "0 8px" }} onClick={() => navigate(-1)}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default ChangePasswordPage;
