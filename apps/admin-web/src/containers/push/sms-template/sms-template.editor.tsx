import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { ProjectSelect } from 'src/features/push/project';
import {
  apiErrorMap,
  createSMSTemplate,
  getSMSTemplate,
  SMSTemplate,
  SMSTemplateTypeSelect,
  updateSMSTemplate,
} from 'src/features/push/sms-template';
import { ApiError, passPushApiErrors } from 'src/services';

const SMSTemplateEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<SMSTemplate>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const getSMSTemplatesDetail = async () => {
    setLoading(true);
    const res = await getSMSTemplate(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getSMSTemplatesDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/push/sms-templates/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/sms-templates', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPushApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) =>
        form.setFields([{ name: key.includes('.') ? key.split('.') : key, errors: [ne.message[key]] }])
      );
    } else {
      message.error(ne.message as string);
    }
  };
  const handleFinished = async (values) => {
    const processedValues = {
      ...values,
    };
    if (isEdit) {
      try {
        await updateSMSTemplate(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createSMSTemplate({ ...processedValues });
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    }
  };
  const [form] = Form.useForm();
  if (isEdit) {
    if (loading || !data) return <Spin />;
  }

  const initialValue = isEdit
    ? {
        ...data,
        projectId: data?.project?.id,
        providerId: data.provider.id,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑短信模版' : '创建短信模版'}</div>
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
          onValuesChange={(changed, all) => {
            if ('smsSignatureId' in changed && changed.smsSignatureId === '') {
              form.setFieldsValue({ smsSignatureId: undefined });
            }
          }}
        >
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商 ID" name="providerId" rules={[{ required: true, message: '请输入提供商 ID' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="提供商模版 ID"
            name="providerTemplateId"
            rules={[{ required: true, message: '请输入提供商模版 ID' }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="模版名称" name="name" rules={[{ required: true, message: '请输入模版名称' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>

          <Form.Item label="模版类型" name="type" rules={[{ required: true, message: '请选择模版类型' }]}>
            <SMSTemplateTypeSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="模版描述" name="description" rules={[{ required: true, message: '请输入模版描述' }]}>
            <Input.TextArea placeholder="请输入" allowClear rows={3} />
          </Form.Item>
          <Form.Item label="短信签名 ID" name="smsSignatureId">
            <Input placeholder="请输入" allowClear />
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
                    navigate(`/push/sms-templates/${params.id}/info`, { replace: true });
                  } else {
                    navigate('/push/sms-templates', { replace: true });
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

export default SMSTemplateEditor;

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
