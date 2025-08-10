import { CreateDeviceSellerDto } from '@haivivi/pms-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { deviceSellerApiErrorMap, useDeviceSeller, LicenseTypeSelect } from 'src/features/device-seller';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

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

const DeviceSellerEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: deviceSeller, fetched, error }] = useDeviceSeller(params.id);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/product-mgt/settings/sellers/info/${params.id}`, { replace: true });
    } else {
      navigate('/product-mgt/settings/sellers', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, deviceSellerApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, create] = useApi(pms.createDeviceSeller, { onSuccess, onFailure });
  const [updateState, update] = useApi(pms.updateDeviceSeller, { onSuccess, onFailure });

  const handleFinished = (values: CreateDeviceSellerDto) => {
    if (isEdit) {
      update({
        searchCriteria: params.id,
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
      return <ErrorBoundary error={error} resourceName="销售渠道" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? deviceSeller : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑销售渠道' : '新建销售渠道'}</div>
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
          <Form.Item hidden={!isEdit} label="销售渠道编号" name="sellerNo">
            <Input placeholder="请填写销售渠道编号" disabled />
          </Form.Item>
          <Form.Item label="销售渠道名称" name="sellerName" rules={[{ required: true, message: '请填写销售渠道名称' }]}>
            <Input placeholder="请填写销售渠道名称" />
          </Form.Item>
          <Form.Item label="许可证类型" name="licenseType">
            <LicenseTypeSelect
              mode="multiple"
            />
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
                    navigate(`/product-mgt/settings/sellers/info/${params.id}`, { replace: true });
                  } else {
                    navigate('/product-mgt/settings/sellers', { replace: true });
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

export default DeviceSellerEditorPage;
