import { Button, DatePicker, Form, Input, message, Space, Spin } from "antd";
import dayjs from "dayjs";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import {
  apiErrorMap,
  createPushDevice,
  getDevice,
  PlatformSelect,
  ProjectSelect,
  PushDevice,
  updateDevice,
} from "src/features/push/device";
import { getErrorMessage } from "src/features/push/message/form";
import { ApiError, passPushApiErrors } from "src/services";

const DeviceEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<PushDevice>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith("new");

  const getDeviceDetail = async () => {
    setLoading(true);
    const res = await getDevice(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getDeviceDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/push/devices/${params.id}/info`, { replace: true });
    } else {
      navigate("/push/devices", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPushApiErrors(err, apiErrorMap);

    if (ne.keys) {
      ne.keys.forEach((key) => {
        form.setFields([{ name: key.includes(".") ? key.split(".") : key, errors: [ne.message[key]] }]);
      });
    } else if ((err.code as string) === "USER_NOT_FOUND") {
      form.setFields([{ name: "userId", errors: [getErrorMessage("USER_NOT_FOUND")] }]);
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
        await updateDevice(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createPushDevice({ ...processedValues });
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
        projectKey: data?.project?.key,
        providerKey: data?.provider?.key,
        lastActiveTime: data.lastActiveTime ? dayjs(data.lastActiveTime) : undefined,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑用户设备" : "创建用户设备"}</div>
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
          <Form.Item label="所属项目" name="projectKey" rules={[{ required: true, message: "请选择所属项目" }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item
            label="用户 ID"
            name="userId"
            normalize={(value) => (typeof value === "string" ? value.trim() : value)} // 自动去除空格
            rules={[{ required: true, message: "请输入用户Id" }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="提供商 Key"
            name="providerKey"
            normalize={(value) => (typeof value === "string" ? value.trim() : value)} // 自动去除空格
            rules={[{ required: true, message: "请输入提供商 Key" }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="推送令牌" name="deviceToken" rules={[{ required: true, message: "请输入推送令牌" }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="设备平台" name="platform">
            <PlatformSelect allowClear />
          </Form.Item>
          <Form.Item label="设备型号类型" name="deviceModel">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="更新时间" name="lastActiveTime">
            <DatePicker showTime placeholder="请选择" style={{ width: "100%" }} />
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
                    navigate(`/push/devices/${params.id}/info`, { replace: true });
                  } else {
                    navigate("/push/devices", { replace: true });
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

export default DeviceEditor;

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
