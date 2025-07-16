import { CreateProjectDto } from '@haivivi/aiot-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { AsyncAdminUserMultiSelect } from 'src/features/admin-user';
import { ProjectApiErrorMap, useProject } from 'src/features/aiot-project';
import { useLoginUser } from 'src/features/session';
import { useApi } from 'src/lib/react-api';
import { aiot, ApiError, passAiotApiErrors } from 'src/services';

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

const ProjectEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: project, loading: getLoading, fetched, error }] = useProject(params.key);
  const [{ result: loginUser }] = useLoginUser();

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/aiot/projects/${params.key}`, { replace: true });
    } else {
      navigate('/aiot/projects', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passAiotApiErrors(err, ProjectApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createProject] = useApi(aiot.createProject, { onSuccess, onFailure });
  const [updateState, updateProject] = useApi(aiot.updateProject, { onSuccess, onFailure });

  const handleFinished = (values: CreateProjectDto) => {
    if (isEdit) {
      updateProject({
        projectSearchCriteria: `key:${params.key}`,
        body: values,
      });
    } else {
      createProject({
        body: values,
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit && !fetched) {
    return <Spin />;
  }

  if (isEdit && error) {
    return <ErrorBoundary error={error} resourceName="项目" />;
  }

  const loading = createState.loading || updateState.loading || getLoading;
  const saveLoading = createState.loading || updateState.loading;
  const initialValues = isEdit ? project : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑项目' : '创建项目'}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValues}
        >
          <Form.Item label="项目名" name="name">
            <Input placeholder="请输入" />
          </Form.Item>
          {!isEdit && (
            <Form.Item
              label="key"
              name="key"
              validateFirst
              rules={[
                { required: true, message: '请输入' },
                {
                  pattern: /^[a-zA-Z][a-zA-Z0-9]*$/,
                  message: '格式有误，请输入字母开头的字母+数字组合',
                },
              ]}
            >
              <Input placeholder="请输入" />
            </Form.Item>
          )}
          <Form.Item label="项目描述" name="desc">
            <Input.TextArea placeholder="请输入" rows={4} />
          </Form.Item>
          <Form.Item label="协作者" name="collaborators">
            <AsyncAdminUserMultiSelect
              disabledId={isEdit ? project?.owner : loginUser?.id}
              placeholder="请输入用户名"
              allowClear
            />
          </Form.Item>

          <Form.Item label="data" name="data">
            <Input.TextArea placeholder="请输入" rows={4} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={saveLoading}>
                保存
              </Button>
              <Button
                disabled={loading}
                type="default"
                danger
                onClick={() => {
                  if (isEdit) {
                    navigate(`/aiot/projects/${params.key}`, { replace: true });
                  } else {
                    navigate('/aiot/projects', { replace: true });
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

export default ProjectEditorPage;
