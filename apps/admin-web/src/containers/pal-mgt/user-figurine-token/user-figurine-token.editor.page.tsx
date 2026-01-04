import { Button, DatePicker, Form, Input, message, Space, Spin } from "antd";
import dayjs from "dayjs";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { userFigurineTokenApiErrorMap, useUserFigurineToken } from "src/features/user-figurine-token";
import { useApi } from "src/lib/react-api";
import { validateMongoId } from "src/lib/validate";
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

const UserFigurineTokenEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: userFigurineToken, fetched, error }] = useUserFigurineToken(params.id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/pal/toys/user-figurine-tokens/${params.id}`, { replace: true });
    } else {
      navigate("/pal/toys/user-figurine-tokens", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, userFigurineTokenApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else if ((err.code as string) === "USER_NOT_FOUND") {
      form.setFields([{ name: "owner", errors: [userFigurineTokenApiErrorMap["USER_NOT_FOUND"].owner] }]);
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createUserFigurineToken] = useApi(pal.createUserFigurineToken, { onSuccess, onFailure });
  const [updateState, updateUserFigurineToken] = useApi(pal.updateUserFigurineToken, { onSuccess, onFailure });

  const handleFinished = (values) => {
    if (isEdit) {
      updateUserFigurineToken({
        userFigurineTokenId: params.id,
        body: { ...values },
      });
    } else {
      createUserFigurineToken({
        body: { ...values },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="UFT" />;
    }
  }

  const loading = createState.loading || updateState.loading;

  const initialValue = isEdit
    ? {
        ...userFigurineToken,
        transferUnlockAt: userFigurineToken.transferUnlockAt ? dayjs(userFigurineToken.transferUnlockAt) : undefined,
        startTransferAt: (userFigurineToken as any).startTransferAt
          ? dayjs((userFigurineToken as any).startTransferAt)
          : undefined,
        withdrawableAfter: userFigurineToken.withdrawableAfter ? dayjs(userFigurineToken.withdrawableAfter) : undefined,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑UFT" : "创建UFT"}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValue}
        >
          {isEdit ? (
            <>
              <Form.Item label="此后可转移" name="transferUnlockAt">
                <DatePicker showTime placeholder="此后可转移" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="开始转移时间" name="startTransferAt">
                <DatePicker showTime placeholder="开始转移时间" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="此后可取消转移" name="withdrawableAfter">
                <DatePicker showTime placeholder="此后可取消转移" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="潮玩昵称" name="nickname">
                <Input placeholder="请填写潮玩昵称" />
              </Form.Item>
              <Form.Item label="UFT 状态" name="state">
                <Input placeholder="请填写UFT 状态" />
              </Form.Item>
            </>
          ) : (
            <>
              <Form.Item
                label="小塑像 ID"
                name="figurineId"
                rules={[
                  { required: true, message: "请填写小塑像 ID" },
                  { validator: validateMongoId, message: "请输入有效的小塑像 ID" },
                ]}
              >
                <Input placeholder="请填写小塑像 ID" />
              </Form.Item>
              <Form.Item
                label="所属用户 ID"
                name="owner"
                rules={[
                  { required: true, message: "请填写所属用户 ID" },
                  { validator: validateMongoId, message: "请输入有效的所属用户 ID" },
                ]}
              >
                <Input placeholder="请填写所属用户 ID" />
              </Form.Item>
            </>
          )}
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
                    navigate(`/pal/toys/user-figurine-tokens/${params.id}`, { replace: true });
                  } else {
                    navigate("/pal/toys/user-figurine-tokens", { replace: true });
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

export default UserFigurineTokenEditorPage;
