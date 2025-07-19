import { CreateGearDto } from '@haivivi/aiot-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { GearApiErrorMap, useGear } from 'src/features/aiot-gear';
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

const GearEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { key: projectKey, gearId } = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: gear, loading: getLoading, fetched, error }] = useGear({ projectKey, gearId });

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/aiot/projects/${projectKey}/gears/${gearId}`, { replace: true });
    } else {
      navigate(`/aiot/projects/${projectKey}/gears`, { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passAiotApiErrors(err, GearApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createGear] = useApi(aiot.createProjectGear, { onSuccess, onFailure });
  const [updateState, updateGear] = useApi(aiot.updateProjectGear, { onSuccess, onFailure });

  const handleFinished = (values: CreateGearDto) => {
    if (isEdit) {
      updateGear({
        projectSearchCriteria: `key:${projectKey}`,
        gearSearchCriteria: gearId,
        body: values,
      });
    } else {
      createGear({ projectSearchCriteria: `key:${projectKey}`, body: values });
    }
  };

  const [form] = Form.useForm();

  if (isEdit && !fetched) {
    return <Spin />;
  }

  if (isEdit && error) {
    return <ErrorBoundary error={error} resourceName="设备" />;
  }

  const loading = createState.loading || updateState.loading || getLoading;
  const saveLoading = createState.loading || updateState.loading;
  const initialValues = isEdit ? gear : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑设备' : '新建设备'}</div>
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
          <Form.Item label="EID" name="eid" rules={[{ required: true, message: '请输入' }]}>
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="SN" name="sn" rules={[{ required: true, message: '请输入' }]}>
            <Input placeholder="请输入" />
          </Form.Item>
          <Form.Item label="绑定用户 ID" name="bindTo">
            <Input placeholder="请输入" />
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
                    navigate(`/aiot/projects/${projectKey}/gears/${gearId}`, { replace: true });
                  } else {
                    navigate(`/aiot/projects/${projectKey}/gears`, { replace: true });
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

export default GearEditorPage;
