import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import { PartnerSelect } from 'src/features/partner';
import { apiErrorMap, createPushProject, getPushProject, PushProject, updateProject } from 'src/features/push/project';
import { ApiError, passPushApiErrors } from 'src/services';

const PushProjectEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<PushProject>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const getProjectsDetail = async () => {
    setLoading(true);
    const res = await getPushProject(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getProjectsDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/push/projects/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/projects', { replace: true });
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
  const handleFinished = async (values: any) => {
    const processedValues = {
      ...values,
    };
    if (isEdit) {
      try {
        await updateProject(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createPushProject({ ...values, status: 'ENABLED' });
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
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑项目' : '创建项目'}</div>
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
          <Form.Item label="项目名" name="name" rules={[{ required: true, message: '请输入项目名' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="项目 KEY" name="projectKey" rules={[{ required: true, message: '请输入项目 KEY' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="合作伙伴" name="partner" rules={[{ required: true, message: '请选择合作伙伴' }]}>
            <PartnerSelect valueField="loginNsKey" placeholder="请选择合作伙伴" allowClear />
          </Form.Item>
          <Form.Item label="项目描述" name="description">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="项目图标" name="icon">
            <CommonUploader dir="push/project" maxFiles={1} />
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
                    navigate(`/push/projects/${params.id}/info`, { replace: true });
                  } else {
                    navigate('/push/projects', { replace: true });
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

export default PushProjectEditor;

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
