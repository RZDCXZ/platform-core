import { Button, ColorPicker, Form, Input, message, Space, Spin } from "antd";
import { Color } from "antd/es/color-picker";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import { PartnerSelect } from "src/features/partner";
import {
  apiErrorMap,
  createResourceLabel,
  CreateResourceLabelDto,
  getResourceLabel,
  ResourceLabel,
  updateResourceLabel,
} from "src/features/resource-label";
import { ApiError, passPmsApiErrors } from "src/services";

const ResourceLabelEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const [data, setData] = useState<ResourceLabel>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith("new");
  const getPartnersDetail = async () => {
    setLoading(true);
    const res = await getResourceLabel(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getPartnersDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/portal/resource-mgt/labels/${params.id}`, { replace: true });
    } else {
      navigate("/portal/resource-mgt/labels", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPmsApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const handleFinished = async (values: CreateResourceLabelDto) => {
    if (isEdit) {
      try {
        await updateResourceLabel(params.id, { ...values });
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createResourceLabel({ ...values });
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
        partnerId: data?.partner?.id,
      }
    : {};
  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑标签" : "创建标签"}</div>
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
          <Form.Item label="标签名" name="name" rules={[{ required: true, message: "请输入标签名" }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="合作伙伴" name="partnerId" rules={[{ required: true, message: "请输入合作伙伴" }]}>
            <PartnerSelect placeholder="请选择合作伙伴" />
          </Form.Item>
          <Form.Item label="标签 KEY" name="key">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="标签描述" name="description">
            <Input placeholder="请输入标签描述" allowClear />
          </Form.Item>
          <Form.Item label="颜色" name="color">
            <ColorPicker onChange={(color: Color) => form.setFieldValue("color", color.toHexString())} showText />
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
                    navigate(`/portal/resource-mgt/labels/${params.id}`, { replace: true });
                  } else {
                    navigate("/portal/resource-mgt/labels", { replace: true });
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

export default ResourceLabelEditor;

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
