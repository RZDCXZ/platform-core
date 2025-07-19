import { UpdateSalesOrderNoDto } from '@haivivi/pms-sdk-ts';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { deviceApiErrorMap, useDevice } from 'src/features/pms-device';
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
const DeviceModifySalesOrderNo = () => {
  const navigate = useNavigate();
  const params = useParams();

  const [{ result: device, fetched, error }] = useDevice(params.id);

  const onSuccess = () => {
    message.success('关联订单号成功');

    navigate(`/product-mgt/devices/devices-list/${params.id}/info`, { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, deviceApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [updateState, updateSalesOrderNo] = useApi(pms.updateDeviceSalesOrderNo, { onSuccess, onFailure });

  const handleFinished = (values: UpdateSalesOrderNoDto & { salesOrderNo: string }) => {
    // 将逗号分隔的字符串转换为数组
    const salesOrderNo = values.salesOrderNo
      .split(/[,，]/)
      .map((no) => no.trim())
      .filter(Boolean);

    updateSalesOrderNo({
      deviceIdOrSN: params.id,
      body: { ...values, salesOrderNo },
    });
  };

  const [form] = Form.useForm();

  if (!fetched) return <Spin />;

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备" />;
  }

  const loading = updateState.loading;
  const initialValue = {
    ...device,
    salesOrderNo: device.salesOrderNo?.join(','),
  };
  return (
    <>
      <Header>
        <div className="title">关联销售订单号</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          initialValues={initialValue}
          onFinish={handleFinished}
          form={form}
        >
          <Form.Item label="设备订单号" name="salesOrderNo">
            <Input placeholder="请输入订单号，多个订单号用逗号分隔" allowClear />
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>

              <Button
                disabled={loading}
                type="default"
                onClick={() => {
                  navigate(`/product-mgt/devices/devices-list/${params.id}/info`, { replace: true });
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
export default DeviceModifySalesOrderNo;
