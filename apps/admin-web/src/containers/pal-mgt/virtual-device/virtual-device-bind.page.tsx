import { Button, Form, message, Space } from "antd";
import { useForm } from "antd/es/form/Form";
import { useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import { AsyncGearSelect } from "src/features/aiot-gear";
import { virtualDeviceApiErrorMap } from "src/features/virtual-device";
import { useApi } from "src/lib/react-api";
import { ApiError, pal, passPalApiErrors } from "src/services";

const VirtualDeviceBindPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const onSuccess = () => {
    message.success("绑定成功");
    navigate(`/pal/virtual-devices/${id}`, { replace: true });
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, virtualDeviceApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [bindState, bindDevice] = useApi(pal.bindDevice, { onSuccess, onFailure });

  const handleFinished = () => {
    const deviceEid = form.getFieldValue("deviceEid");

    if (deviceEid) {
      bindDevice({
        virtualDeviceId: id,
        body: {
          eid: deviceEid,
        },
      });
    }
  };

  const [form] = useForm();

  const loading = bindState.loading;

  return (
    <div>
      <Header>
        <div className="title">绑定设备</div>
      </Header>
      <Body>
        <Form
          form={form}
          disabled={loading}
          onFinish={handleFinished}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="on"
          style={{ width: 800 }}
        >
          <Form.Item label="物理设备" name="deviceEid">
            <AsyncGearSelect placeholder="请选择 EID" labelField="eid" valueField="eid" />
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>
              <Button
                type="default"
                onClick={() => {
                  // go back
                  navigate(`/pal/virtual-devices/${id}`, { replace: true });
                }}
                disabled={loading}
              >
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </div>
  );
};

export default VirtualDeviceBindPage;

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
