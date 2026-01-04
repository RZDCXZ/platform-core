import { CreateVoiceDto } from "@haivivi/pal-sdk-ts";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from "antd";
import { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { CommonUploader } from "src/components/uploader";
import { TTSModelSelect } from "src/features/tts-model";
import { useVoice } from "src/features/voice";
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

type EditorValues = CreateVoiceDto & {};

const VoiceEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const localtion = useLocation();
  const params = useParams();

  const isEdit = !localtion.pathname.endsWith("new");
  const [form] = Form.useForm<EditorValues>();

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/characters/voices/info/${params.id}`;
    } else {
      return "/pal/setting/characters/voices";
    }
  }, [isEdit, params.id]);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");
    navigate(backTo, { replace: true });
  };
  const onFailure = (err) => {
    message.error(err.message);
  };

  const [createState, createVoice] = useApi(pal.createVoice, { onSuccess, onFailure });
  const [updateState, updateVoice] = useApi(pal.updateVoice, { onSuccess, onFailure });
  const [{ result: voice, fetched, error, loading: getLoading }] = useVoice(params.id);

  const handleFinished = async (values: EditorValues) => {
    if (isEdit) {
      updateVoice({
        voiceId: params.id,
        body: { ...values, displayOrder: values.displayOrder || 0 },
      });
    } else {
      createVoice({
        body: { ...values, displayOrder: values.displayOrder || 0 },
      });
    }
  };

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="声音资源" />;
    }
  }

  const loading = createState.loading || updateState.loading || getLoading;
  const initialValue = isEdit
    ? {
        ...voice,
        ttsModelId: voice?.ttsModel?.id,
        displayOrder: voice?.displayOrder || 0,
      }
    : {
        displayOrder: 0,
      };

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑声音资源" : "新建声音资源"}</div>
      </Header>
      <div style={{ marginTop: 12 }} />
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValue}
          disabled={loading}
        >
          <Form.Item name="name" label="声音名称" rules={[{ required: true, message: "请输入声音名称" }]}>
            <Input placeholder="请输入声音名称" />
          </Form.Item>

          <Form.Item name="voicer" label="声音作者" rules={[{ required: true, message: "请输入声音作者" }]}>
            <Input placeholder="请输入声音作者" />
          </Form.Item>

          <Form.Item label="作者头像" name="avatar" rules={[{ required: true, message: "请上传作者头像" }]}>
            <CommonUploader dir={uploadPaths.voice.avatar(isEdit ? voice?.id : undefined)} maxFiles={1} />
          </Form.Item>

          <Form.Item name="ttsModelId" label="声音模型" rules={[{ required: true, message: "请选择声音模型" }]}>
            <TTSModelSelect placeholder="请选择声音模型" />
          </Form.Item>

          <Form.Item name="parameter" label="配置参数" rules={[{ required: true, message: "请输入配置参数" }]}>
            <Input.TextArea placeholder="请输入配置参数" rows={6} />
          </Form.Item>

          <Form.Item name="showcase" label="演示文本" rules={[{ required: true, message: "请输入演示文本" }]}>
            <Input.TextArea placeholder="请输入演示文本" rows={6} />
          </Form.Item>

          <Form.Item name="showcaseAudio" label="演示URL">
            <Input placeholder="请输入演示URL" />
          </Form.Item>

          <Form.Item label="展示顺序" name="displayOrder">
            <InputNumber style={{ minWidth: 150 }} placeholder="请填写展示顺序" />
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

export default VoiceEditorPage;
