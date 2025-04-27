import { CreateTriggerDto } from '@haivivi/pal-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { MultiSourceUploader } from 'src/components/uploader';
import MediaUploaderGroup from 'src/features/media/media-upload-group';
import { apiErrorMap, TriggerSelect, useTrigger } from 'src/features/trigger';
import { useApi } from 'src/lib/react-api';
import { validateMongoId } from 'src/lib/validate';
import { ApiError, pal, passPalApiErrors } from 'src/services';

const TriggerEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: trigger, fetched, error }] = useTrigger(params.id);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/pal/trigger/${params.id}`, { replace: true });
    } else {
      navigate('/pal/trigger', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createTrigger] = useApi(pal.createTrigger, { onSuccess, onFailure });
  const [updateState, updateTrigger] = useApi(pal.updateTrigger, { onSuccess, onFailure });

  const handleFinished = (values: CreateTriggerDto) => {
    if (isEdit) {
      updateTrigger({
        triggerId: params.id,
        body: { ...values },
      });
    } else {
      createTrigger({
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
      return <ErrorBoundary error={error} resourceName="触发器规则" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? { ...trigger } : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑触发器规则' : '创建触发器规则'}</div>
      </Header>
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="off"
          onFinish={handleFinished}
          initialValues={initialValue}
        >
          <Form.Item label="唯一 KEY" name="key" rules={[{ required: true, message: '请输入唯一 KEY' }]}>
            <Input placeholder="请输入唯一 KEY" allowClear disabled={isEdit} />
          </Form.Item>
          <Form.Item label="类型" name="type" rules={[{ required: true, message: '请选择类型' }]}>
            <TriggerSelect placeholder="请选择类型" allowClear />
          </Form.Item>
          <Form.Item
            label="目标 ID"
            name="target"
            rules={[{ required: true, validator: validateMongoId, message: '请输入有效的目标 ID' }]}
          >
            <Input placeholder="请输入目标 ID" allowClear />
          </Form.Item>
          <Form.Item label="触发器描述:" name="description">
            <Input placeholder="请输入触发器描述" allowClear />
          </Form.Item>
          <MediaUploaderGroup
            label="头像:"
            fieldName={['websiteSettings', 'h201', 'avatar']}
            mediaAssetsKey="avatar"
            form={form}
            mediaAssets={trigger?.websiteSettings?.h201}
          />
          <MediaUploaderGroup
            label="签名:"
            fieldName={['websiteSettings', 'h201', 'signature']}
            mediaAssetsKey="signature"
            form={form}
            mediaAssets={trigger?.websiteSettings?.h201?.signature}
          />
          <Form.Item label="展示音频" name={['websiteSettings', 'h201', 'audioUrl']}>
            <MultiSourceUploader fileType="file" dir="trigger" maxFiles={1} />
          </Form.Item>

          <Form.Item label="购买链接:" name={['websiteSettings', 'h201', 'buyLink']}>
            <Input placeholder="请输入购买链接" allowClear />
          </Form.Item>
          <Form.Item label="跳转链接:" name={['websiteSettings', 'redirectTo']}>
            <Input placeholder="请输入跳转链接" allowClear />
          </Form.Item>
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
                    navigate(`/pal/trigger/${params.id}`, { replace: true });
                  } else {
                    navigate('/pal/trigger', { replace: true });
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

export default TriggerEditor;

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
