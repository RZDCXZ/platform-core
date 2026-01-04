import { CreateChatTopicDto } from "@haivivi/pal-sdk-ts";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, ColorPicker, Form, Input, message, Space, Spin } from "antd";
import { Color } from "antd/es/color-picker";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { MediaAssetsUploader, MultiSourceUploader, MultiSourceUploadFile } from "src/components/uploader";
import { chatTopicApiErrorMap, useChatTopic } from "src/features/chat-topic";
import { TunedLLMSelect } from "src/features/tuned-llm";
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

const ChatTopicEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: chatTopic, fetched, error }] = useChatTopic(params.id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/pal/setting/characters/chat-topics/${params.id}`, { replace: true });
    } else {
      navigate("/pal/setting/characters/chat-topics", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, chatTopicApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createChatTopic] = useApi(pal.createChatTopic, { onSuccess, onFailure });
  const [updateState, updateChatTopic] = useApi(pal.updateChatTopic, { onSuccess, onFailure });

  const handleFinished = (values: CreateChatTopicDto) => {
    if (isEdit) {
      updateChatTopic({
        chatTopicId: params.id,
        body: { ...values, mediaAssets: form.getFieldValue(["mediaAssets"]) },
      });
    } else {
      createChatTopic({
        body: { ...values, mediaAssets: form.getFieldValue(["mediaAssets"]) },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="聊天主题" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit
    ? {
        ...chatTopic,
        tunedLLMId: chatTopic?.tunedLLM?.id,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑聊天主题" : "创建聊天主题"}</div>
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
          <Form.Item label="标题" name="title" rules={[{ required: true, message: "请填写标题" }]}>
            <Input placeholder="请填写标题" />
          </Form.Item>

          <Form.Item label="聊天主题头像" name="avatarUrl">
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => {
                message.warning(error);
              }}
              onChange={(newValue: MultiSourceUploadFile) => {
                if (!newValue) {
                  return;
                }
                form.setFieldsValue({ avatarUrl: newValue.url });
              }}
              dir={uploadPaths.chatTopic.avatar(isEdit ? chatTopic?.id : undefined)}
              maxFiles={1}
              fileType="file"
            />
          </Form.Item>

          <Form.Item label="聊天主题封面图" name="coverImageUrl">
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => {
                message.warning(error);
              }}
              onChange={(newValue: MultiSourceUploadFile) => {
                if (!newValue) {
                  return;
                }
                form.setFieldsValue({ coverImageUrl: newValue.url });
              }}
              dir={uploadPaths.chatTopic.cover(isEdit ? chatTopic?.id : undefined)}
              maxFiles={1}
              fileType="file"
            />
          </Form.Item>

          <Form.Item label="副标题" name="subtitle" rules={[{ required: true, message: "请填写副标题" }]}>
            <Input placeholder="请填写副标题" />
          </Form.Item>

          <Form.Item label="聊天主题简介" name="description">
            <Input placeholder="请填写聊天主题简介" />
          </Form.Item>

          <Form.Item label="聊天主题模型的提示词" name="prompt">
            <Input placeholder="请填写提示词" />
          </Form.Item>

          <Form.Item label="聊天主题的LLM" name="tunedLLMId">
            <TunedLLMSelect placeholder="请选择预训练大模型" />
          </Form.Item>
          <Form.Item label="主题颜色" name="themeColor">
            <ColorPicker onChange={(color: Color) => form.setFieldValue("themeColor", color.toHexString())} showText />
          </Form.Item>
          <MediaAssetsUploader
            dir={uploadPaths.chatTopic.mediaAsset.avatar(params.id)}
            label="头像"
            fieldName={["mediaAssets", "avatar"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.chatTopic.mediaAsset.advertiseAvatar(params.id)}
            label="广告头像"
            fieldName={["mediaAssets", "advertiseAvatar"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.chatTopic.mediaAsset.cover(params.id)}
            label="封面图"
            fieldName={["mediaAssets", "cover"]}
            form={form}
          />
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
                    navigate(`/pal/setting/characters/chat-topics/${params.id}`, { replace: true });
                  } else {
                    navigate("/pal/setting/characters/chat-topics", { replace: true });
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

export default ChatTopicEditorPage;
