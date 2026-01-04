import { CreateTtsModelDto } from "@haivivi/pal-sdk-ts";
import { Button, Form, Input, message, Space, Spin } from "antd";
import { useEffect, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { useTTSModel } from "src/features/tts-model";
import { useApi } from "src/lib/react-api";
import { pal } from "src/services";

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

type EditorValues = CreateTtsModelDto & {
  secrets_show?: string;
};

const TTSModelEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const localtion = useLocation();
  const params = useParams();

  const isEdit = !localtion.pathname.endsWith("new");
  const [form] = Form.useForm<EditorValues>();

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/model/tts/info/${params.id}`;
    } else {
      return "/pal/setting/model/tts";
    }
  }, [isEdit, params.id]);

  const onSuccess = (msg: string, backToUrl?: string) => {
    message.success(msg);
    navigate(backToUrl || backTo, { replace: true });
  };
  const onFailure = (err) => {
    message.error(err.message);
  };

  const [createState, createTTSModel] = useApi(pal.createTtsModel, {
    onSuccess: () => onSuccess("创建成功"),
    onFailure,
  });
  const [updateState, updateTTSModel] = useApi(pal.updateTtsModel, {
    onSuccess: () => onSuccess("编辑成功"),
    onFailure,
  });
  const [getState] = useTTSModel(params.id);

  const loading = createState.loading || updateState.loading || getState.loading;

  const handleFinished = async (values: EditorValues) => {
    delete values.secrets_show;
    if (isEdit) {
      updateTTSModel({
        ttsModelId: params.id,
        body: { ...values },
      });
    } else {
      createTTSModel({
        body: { ...values, ...(!values.secrets && { secrets: "" }) },
      });
    }
  };

  useEffect(() => {
    if (getState.result) {
      form.setFieldsValue(getState.result);
    }
  }, [getState]);

  if (isEdit && !getState.fetched) {
    return <Spin />;
  }

  if (isEdit && getState.error) {
    return <ErrorBoundary error={getState.error} resourceName="声音模型" />;
  }

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑声音模型" : "新建声音模型"}</div>
      </Header>
      <div style={{ marginTop: 12 }} />
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={getState.result}
          disabled={loading}
        >
          <Form.Item name="name" label="声音模型名" rules={[{ required: true, message: "请输入声音模型名" }]}>
            <Input placeholder="请输入声音模型名" />
          </Form.Item>

          <Form.Item name="vendor" label="供应商" rules={[{ required: true, message: "请输入模型的供应商" }]}>
            <Input placeholder="请输入模型的供应商" />
          </Form.Item>

          <Form.Item name="driver" label="驱动程序" rules={[{ required: true, message: "请输入模型的驱动程序" }]}>
            <Input.TextArea placeholder="请输入模型的驱动程序" rows={6} />
          </Form.Item>

          <Form.Item name="parameter" label="配置参数" rules={[{ required: true, message: "请输入模型的配置参数" }]}>
            <Input.TextArea placeholder="请输入模型的配置参数" rows={6} />
          </Form.Item>

          <Form.Item hidden={isEdit} name="secrets" label="敏感数据">
            <Input.TextArea placeholder="请输入模型的敏感数据" rows={6} />
          </Form.Item>

          <Form.Item hidden={!isEdit} name="secrets_show" label="敏感数据">
            <Input.TextArea
              placeholder="内容已隐藏，如需更新请填写新的内容"
              rows={6}
              onChange={(val) => form.setFieldValue("secrets", val.target.value)}
            />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" loading={loading} htmlType="submit">
                提交
              </Button>
              <Button
                type="default"
                danger
                disabled={loading}
                onClick={() => {
                  // go back
                  navigate(backTo, { replace: true });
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

export default TTSModelEditorPage;
