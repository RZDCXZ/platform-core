import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Space, Spin } from "antd";
import { isArray } from "lodash";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import { CommonUploader } from "src/components/uploader";
import { apiErrorMap, createPartner, getPartner, Partner, updatePartner } from "src/features/partner";
import { ApiError, passPortalApiErrors } from "src/services";

const PartnerEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<Partner>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith("new");

  const getPartnersDetail = async () => {
    setLoading(true);
    const res = await getPartner(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getPartnersDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/portal/partners/${params.id}`, { replace: true });
    } else {
      navigate("/portal/partners", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPortalApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) =>
        form.setFields([{ name: key.includes(".") ? key.split(".") : key, errors: [ne.message[key]] }])
      );
    } else {
      message.error(ne.message as string);
    }
  };
  const handleFinished = async (values: any) => {
    const processArrayValue = (value: any): string[] => {
      return isArray(value) ? value : value ? value.split(";") : [];
    };

    const processedValues = {
      ...values,
      acl: {
        roles: processArrayValue(values.acl.roles),
        namespaces: processArrayValue(values.acl.namespaces),
        products: processArrayValue(values.acl.products),
      },
    };
    if (isEdit) {
      try {
        await updatePartner(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createPartner(processedValues);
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
        acl: {
          roles: isArray(data.acl.roles) ? data.acl.roles.join(";") : data.acl.roles,
          namespaces: isArray(data.acl.namespaces) ? data.acl.namespaces.join(";") : data.acl.namespaces,
          products: isArray(data.acl.products) ? data.acl.products.join(";") : data.acl.products,
        },
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑合作伙伴" : "创建合作伙伴"}</div>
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
          <Form.Item label="名称" name="name" rules={[{ required: true, message: "请输入名称" }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="Login Ns Key"
            name="loginNsKey"
            rules={[{ required: true, message: "请输入 Login Ns Key" }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item
            label="Login Email Domain"
            name="loginEmailDomain"
            rules={[{ required: true, message: "请输入 Login Email Domain" }]}
          >
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="角色范围" name={["acl", "roles"]}>
            <Input
              placeholder="请输入,允许输入多个,以英文分号分割"
              onChange={() => form.setFields([{ name: ["acl", "roles"], errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="报告的用户范围" name={["acl", "namespaces"]}>
            <Input
              placeholder="请输入,允许输入多个,以英文分号分割"
              onChange={() => form.setFields([{ name: ["acl", "namespaces"], errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="产品数据范围" name={["acl", "products"]}>
            <Input
              placeholder="请输入,允许输入多个,以英文分号分割"
              onChange={() => form.setFields([{ name: ["acl", "products"], errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="企业全称" name="fullName">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="统一社会信用代码" name="usciCode">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="企业联系人" name="contactName">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="联系方式" name="contactNum">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="营业执照" name="licensePic">
            <CommonUploader dir={uploadPaths.partner.licensePic(params.id)} maxFiles={1} />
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
                    navigate(`/portal/partners/${params.id}`, { replace: true });
                  } else {
                    navigate("/portal/partners", { replace: true });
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

export default PartnerEditor;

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
