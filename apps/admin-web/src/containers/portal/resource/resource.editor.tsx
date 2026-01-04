import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Space, Spin } from "antd";
import { isArray } from "lodash";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { styled } from "styled-components";

import { MultiSourceUploader, MultiSourceUploadFile } from "src/components/uploader";
import { PartnerSelect } from "src/features/partner";
import { apiErrorMap, createResource, getResource, Resource, updateResource } from "src/features/resource";
import { validateMongoId } from "src/lib/validate";
import { ApiError, passPmsApiErrors } from "src/services";

const ResourceEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<Resource>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith("new");
  const getPartnersDetail = async () => {
    setLoading(true);
    const res = await getResource(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getPartnersDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/portal/resource-mgt/resources/${params.id}`, { replace: true });
    } else {
      navigate("/portal/resource-mgt/resources", { replace: true });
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
  const handleFinished = async (value) => {
    const processedValues = {
      ...value,
      labelIds: isArray(value.labelIds) ? value.labelIds : value.labelIds ? value.labelIds.split(";") : [],
    };
    if (isEdit) {
      try {
        await updateResource(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createResource(processedValues);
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
        labelIds: data.labels.length ? data.labels.map((v) => v.id).join(";") : [],
        partnerId: data?.partner?.id,
      }
    : {};
  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑资源" : "创建资源"}</div>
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
          <Form.Item label="资源名" name="name" rules={[{ required: true, message: "请输入资源名" }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="合作伙伴" name="partnerId" rules={[{ required: true, message: "请选择合作伙伴" }]}>
            <PartnerSelect placeholder="请选择合作伙伴" />
          </Form.Item>
          <Form.Item label="资源 KEY" name="key">
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="内容" name="url" rules={[{ required: true, message: "请上传" }]}>
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => {
                message.warning(error);
              }}
              onChange={(newValue: MultiSourceUploadFile) => {
                if (!newValue) {
                  return;
                }
                form.setFieldsValue({ contentType: newValue && newValue.type ? newValue.type : "" });
                form.setFieldsValue({ url: newValue.url });
              }}
              dir={uploadPaths.resource.url(params.id)}
              maxFiles={1}
              fileType="file"
            />
          </Form.Item>
          <Form.Item
            label="标签"
            name="labelIds"
            rules={[
              {
                validator: async (_, value) => {
                  if (!value) {
                    return Promise.resolve();
                  }
                  // 确保 value 是字符串类型
                  const valueStr = typeof value === "string" ? value : isArray(value) ? value.join(";") : String(value);
                  const ids = valueStr.split(";").map((id) => id.trim());
                  const invalidIds: string[] = [];

                  for (const id of ids) {
                    try {
                      await validateMongoId(_, id);
                    } catch {
                      invalidIds.push(id);
                    }
                  }

                  if (invalidIds.length > 0) {
                    return Promise.reject(new Error(`以下标签ID无效: ${invalidIds.join(", ")}`));
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="请输入,允许输入多个,以英文分号分割"
              onChange={() => form.setFields([{ name: "labelIds", errors: null }])}
              allowClear
            />
          </Form.Item>
          <Form.Item label="文件类型" name="contentType">
            <Input placeholder="请输入" allowClear />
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
                    navigate(`/portal/resource-mgt/resources/${params.id}`, { replace: true });
                  } else {
                    navigate("/portal/resource-mgt/resources", { replace: true });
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

export default ResourceEditor;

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
