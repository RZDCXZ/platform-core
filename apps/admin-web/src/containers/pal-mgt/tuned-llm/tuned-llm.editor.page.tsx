import { CreateTunedLLMDto } from '@haivivi/pal-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { tunedLLMApiErrorMap, useTunedLLM } from 'src/features/tuned-llm';
import { useApi } from 'src/lib/react-api';
import { ApiError, pal, passPalApiErrors } from 'src/services';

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

type EditorValues = CreateTunedLLMDto & {
  secrets_show?: string;
};

const TunedLLMEditorPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');
  const [form] = Form.useForm<EditorValues>();

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/model/tuned-llm/info/${params.id}`;
    } else {
      return '/pal/setting/model/tuned-llm';
    }
  }, [isEdit, params.id]);

  const onSuccess = (msg: string, backToUrl?: string) => {
    message.success(msg);
    navigate(backToUrl || backTo, { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, tunedLLMApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key as any, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createTunedLLM] = useApi(pal.createTunedLLM, {
    onSuccess: () => onSuccess('创建成功'),
    onFailure,
  });
  const [updateState, updateTunedLLM] = useApi(pal.updateTunedLLM, {
    onSuccess: () => onSuccess('编辑成功'),
    onFailure,
  });
  const [getState] = useTunedLLM(params.id);
  const loading = createState.loading || updateState.loading || getState.loading;

  const handleFinished = async (values: EditorValues) => {
    delete values.secrets_show;
    if (isEdit) {
      updateTunedLLM({
        tunedLLMId: params.id,
        body: { ...values },
      });
    } else {
      createTunedLLM({
        body: { ...values, ...(!values.secrets && { secrets: '' }) },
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
    return <ErrorBoundary error={getState.error} resourceName="模型" />;
  }

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑预训练大模型' : '新建预训练大模型'}</div>
      </Header>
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
          <Form.Item name="name" label="预训练大模型名" rules={[{ required: true, message: '请输入预训练大模型名' }]}>
            <Input placeholder="请输入预训练大模型名" disabled={loading} />
          </Form.Item>

          <Form.Item
            name="key"
            label="预训练大模型 key"
            rules={[{ required: true, message: '请输入预训练大模型 key' }]}
          >
            <Input placeholder="请输入模型的大模型 key" disabled={loading} />
          </Form.Item>

          <Form.Item name="llm" label="大模型" rules={[{ required: true, message: '请输入模型的大模型' }]}>
            <Input placeholder="请输入模型的大模型" disabled={loading} />
          </Form.Item>

          <Form.Item name="driver" label="驱动程序" rules={[{ required: true, message: '请输入模型的驱动程序' }]}>
            <Input.TextArea placeholder="请输入模型的驱动程序" rows={6} />
          </Form.Item>

          <Form.Item name="parameter" label="配置参数" rules={[{ required: true, message: '请输入模型的配置参数' }]}>
            <Input.TextArea placeholder="请输入模型的配置参数" rows={6} />
          </Form.Item>

          <Form.Item hidden={isEdit} name="secrets" label="敏感数据">
            <Input.TextArea placeholder="请输入模型的敏感数据" rows={6} />
          </Form.Item>

          <Form.Item hidden={!isEdit} name="secrets_show" label="敏感数据">
            <Input.TextArea
              placeholder="内容已隐藏，如需更新请填写新的内容"
              rows={6}
              onChange={(val) => form.setFieldValue('secrets', val.target.value)}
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

export default TunedLLMEditorPage;
