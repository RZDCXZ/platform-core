import { UpdateResellerDto } from "@haivivi/pms-sdk-ts";
import { Button, Form, Input, message, Space, Spin } from "antd";
import { isEmpty } from "lodash";
import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { resellerApiErrorMap, useReseller } from "src/features/reseller";
import { useApi } from "src/lib/react-api";
import { ApiError, PassApiError, pms } from "src/services";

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
  height: 576px;
  background: white;
  padding: 24px;
  display: flex;
  justify-content: center;
`;

export const ApiErrors = (err: ApiError, map: { [key: string]: { [key: string]: string } }): PassApiError => {
  const { details = [], code } = err;
  const messageObj = {};
  const cacheKeys = [];
  if (!details.length || isEmpty(details)) return err;
  details.forEach(({ field, message }) => {
    field.split(",").forEach((key) => {
      cacheKeys.push(key);
      if (map[code]?.[String(key)]) {
        messageObj[key] = map[code]?.[String(key)];
      } else {
        messageObj[key] = message;
      }
    });
  });
  return {
    code,
    keys: cacheKeys,
    message: messageObj,
  };
};

const ResellerEditorPage: React.FC = () => {
  const param = useParams();
  const nav = useNavigate();
  const [form] = Form.useForm();
  const [{ result: reseller, fetched, error }] = useReseller(param.id);

  const onSuccess = () => {
    message.success("编辑成功");
    nav(`/product-mgt/settings/reseller/${param.id}/info`);
  };
  const onFailure = (err: ApiError) => {
    const ne = ApiErrors(err, resellerApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        form.setFields([{ name: key, errors: [ne.message[key]] }]);
      });
    } else {
      message.error(ne.message as string);
    }
  };
  const [updateState, updateReseller] = useApi(pms.updateReseller, { onSuccess, onFailure });

  const handleFinished = (values: UpdateResellerDto) => {
    updateReseller({
      resellerId: param.id,
      body: { ...values },
    });
  };
  const loading = updateState.loading;
  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="经销商" />;
  }

  return (
    <>
      <Header>
        <div className="title">{"编辑经销商"}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: "40%" }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={{ name: reseller.name, description: reseller.description, bu: reseller.bu }}
        >
          <Form.Item label="经销商名" name="name" rules={[{ required: true, message: "请输入经销商名" }]}>
            <Input placeholder="请输入经销商名" />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input placeholder="请输入" />
          </Form.Item>

          <Form.Item label="商业单位" name="bu" rules={[{ required: true, message: "请填写商业单位" }]}>
            <Input placeholder="请填写商业单位" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提 交
              </Button>

              <Button
                disabled={loading}
                type="default"
                danger
                onClick={() => {
                  nav(-1);
                }}
              >
                取 消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
};

export default ResellerEditorPage;
