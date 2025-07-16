import { CreateAgentDto } from '@haivivi/aiot-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { AgentApiErrorMap, useAgent } from 'src/features/aiot-agent';
import { AsyncGearSelect } from 'src/features/aiot-gear';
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

const AgentEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { key: projectKey, agentId } = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: agent, loading: getLoading, fetched, error }] = useAgent({ projectKey, agentId });

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/aiot/projects/${projectKey}/agents/${agentId}`, { replace: true });
    } else {
      navigate(`/aiot/projects/${projectKey}/agents`, { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passAiotApiErrors(err, AgentApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createAgent] = useApi(aiot.registerProjectAgent, { onSuccess, onFailure });
  const [updateState, updateAgent] = useApi(aiot.updateProjectAgent, { onSuccess, onFailure });

  const handleFinished = (values: CreateAgentDto) => {
    if (isEdit) {
      updateAgent({
        projectSearchCriteria: `key:${projectKey}`,
        agentId,
        body: values,
      });
    } else {
      createAgent({ projectSearchCriteria: `key:${projectKey}`, body: values });
    }
  };

  const [form] = Form.useForm();

  if (isEdit && !fetched) {
    return <Spin />;
  }

  if (isEdit && error) {
    return <ErrorBoundary error={error} resourceName="agent" />;
  }

  const loading = createState.loading || updateState.loading || getLoading;
  const saveLoading = createState.loading || updateState.loading;
  const initialValues = isEdit ? agent : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑agent' : '新建agent'}</div>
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
          <Form.Item label="对应设备 ID" name="gearId" rules={[{ required: true, message: '请输入' }]}>
            <AsyncGearSelect projectKey={projectKey} placeholder="请输入" />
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
                    navigate(`/aiot/projects/${projectKey}/agents/${agentId}`, { replace: true });
                  } else {
                    navigate(`/aiot/projects/${projectKey}/agents`, { replace: true });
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

export default AgentEditorPage;
