import { UpdateLastSeenDto } from "@haivivi/pms-sdk-ts";
import { Button, DatePicker, Form, Input, message, Space, Spin } from "antd";
import dayjs from "dayjs";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { deviceApiErrorMap, useDevice } from "src/features/pms-device";
import { useApi } from "src/lib/react-api";
import { ApiError, passPalApiErrors, pms } from "src/services";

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

const DeviceRecentlyUsed = () => {
  const navigate = useNavigate();
  const params = useParams();

  const [{ result: device, fetched, error }] = useDevice(params.id);

  const onSuccess = () => {
    message.success("修改成功");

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
  const [updateState, updateLastSeen] = useApi(pms.updateDeviceLastSeen, { onSuccess, onFailure });

  const handleFinished = (values: UpdateLastSeenDto) => {
    updateLastSeen({
      deviceIdOrSN: params.id,
      body: { ...values },
    });
  };

  const [form] = Form.useForm();

  if (!fetched) return <Spin />;

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备" />;
  }

  const loading = updateState.loading;
  const initialValue = { ...device, mfrId: device?.mfr.id, sellerId: device?.seller.id };
  if (initialValue.lastSeenAt) initialValue.lastSeenAt = dayjs(initialValue.lastSeenAt) as any;

  const disabledDate = (current) => {
    return current && dayjs(current) > dayjs().endOf("day");
  };
  return (
    <>
      <Header>
        <div className="title">修改最近使用属性</div>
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
          <Form.Item label="最后活跃时间" name="lastSeenAt">
            <DatePicker
              disabledDate={disabledDate}
              format="YYYY-MM-DD HH:mm"
              style={{ width: "100%" }}
              allowClear
              showTime
              placeholder="请选择"
            />
          </Form.Item>
          <Form.Item label="最后活跃IP" name="lastSeenIp">
            <Input placeholder="请填写" />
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
export default DeviceRecentlyUsed;
