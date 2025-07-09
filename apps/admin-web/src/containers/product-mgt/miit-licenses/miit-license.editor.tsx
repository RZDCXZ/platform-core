import { CreateMIITLicenseDto } from '@haivivi/pms-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { miitLicenseApiErrorMap, useMIITLicense } from 'src/features/miit-license';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPmsApiErrors, pms } from 'src/services';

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

const MIITLicenseEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: miitLicense, fetched, error }] = useMIITLicense(params.id || '');

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/product-mgt/devices/miit-licenses/${params.id}`, { replace: true });
    } else {
      navigate('/product-mgt/devices/miit-licenses', { replace: true });
    }
  };

  const onFailure = (err: ApiError) => {
    const ne = passPmsApiErrors(err, miitLicenseApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, create] = useApi(pms.createMIITLicense, { onSuccess, onFailure });
  const [updateState, update] = useApi(pms.updateMIITLicense, { onSuccess, onFailure });

  const handleFinished = (values: CreateMIITLicenseDto) => {
    if (isEdit) {
      update({
        searchCriteria: params.id!,
        body: { ...values },
      });
    } else {
      create({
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
      return <ErrorBoundary error={error} resourceName="工信部入网许可" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? miitLicense : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑工信部入网许可' : '新建工信部入网许可'}</div>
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
          {!isEdit && (
            <>
              <Form.Item label="IMEI" name="imei" rules={[{ required: true, message: '请填写IMEI' }]}>
                <Input placeholder="请输入IMEI" />
              </Form.Item>

              <Form.Item
                label="入网许可号"
                name="licenseNumber"
                rules={[{ required: true, message: '请填写入网许可号' }]}
              >
                <Input placeholder="请输入入网许可号" />
              </Form.Item>
            </>
          )}
          <Form.Item label="型号" name="model" rules={[{ required: true, message: '请填写型号' }]}>
            <Input placeholder="请输入型号" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
              </Button>

              <Button
                disabled={loading}
                type="default"
                danger
                onClick={() => {
                  if (isEdit) {
                    navigate(`/product-mgt/devices/miit-licenses/${params.id}`, { replace: true });
                  } else {
                    navigate('/product-mgt/devices/miit-licenses', { replace: true });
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

export default MIITLicenseEditorPage;
