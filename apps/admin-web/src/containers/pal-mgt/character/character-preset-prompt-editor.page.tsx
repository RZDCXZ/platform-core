import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { CommonUploader } from 'src/components/uploader';
import { useCharacterPresetPrompt } from 'src/features/character';
import { useApi } from 'src/lib/react-api';
import { pal } from 'src/services';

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

const CharacterPresetPromptEditorPage = () => {
  const localtion = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const isEdit = !localtion.pathname.endsWith('new');
  const [form] = Form.useForm();

  const [{ result: characterPresetPrompt, fetched, error }] = useCharacterPresetPrompt(params.id);

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/characters/hints/${params.id}`;
    } else {
      return '/pal/setting/characters/hints';
    }
  }, [isEdit, params.id]);

  const onSuccess = (msg: string) => () => {
    message.success(msg);
    navigate(backTo, { replace: true });
  };

  const onFailure = (err: any) => {
    message.error(err.message);
  };

  const handleSubmit = async () => {
    try {
      const prompt = await form.validateFields();
      if (!isEdit) {
        await createPrompt({
          body: {
            title: prompt.title,
            prompt: prompt.prompt,
            icon: prompt.icon,
            displayOrder: prompt.displayOrder || 0,
          },
        });
      } else {
        const icon = prompt.icon === undefined ? '' : prompt.icon;
        await updatePrompt({
          presetPromptId: params.id,
          body: {
            title: prompt.title,
            prompt: prompt.prompt,
            icon: icon,
            displayOrder: prompt.displayOrder || 0,
          },
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const [updateState, updatePrompt] = useApi(pal.updatePresetPrompt, { onSuccess: onSuccess('更新成功'), onFailure });
  const [createState, createPrompt] = useApi(pal.createPresetPrompt, { onSuccess: onSuccess('创建成功'), onFailure });

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="预设提示词" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit
    ? { ...characterPresetPrompt, displayOrder: characterPresetPrompt?.displayOrder || 0 }
    : {
        displayOrder: 0,
      };

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑预设提示词' : '创建预设提示词'}</div>
      </Header>

      <div style={{ marginTop: 12 }} />

      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          initialValues={initialValue}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="off"
          disabled={loading}
          onFinish={handleSubmit}
        >
          <Form.Item label="提示词标题" name="title" rules={[{ required: true, message: '请填写提示词标题' }]}>
            <Input placeholder="请填写提示词标题" />
          </Form.Item>
          <Form.Item label="提示词内容" name="prompt" rules={[{ required: true, message: '请填写提示词内容' }]}>
            <Input.TextArea rows={12} placeholder="请填写提示词内容" />
          </Form.Item>
          <Form.Item label="图标" name="icon">
            <CommonUploader
              dir={uploadPaths.presetPrompt.icon(
                isEdit ? characterPresetPrompt?.id : undefined
              )}
              maxFiles={1}
            />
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
                onClick={() => {
                  navigate(backTo, { replace: true });
                }}
                disabled={loading}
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

export default CharacterPresetPromptEditorPage;
