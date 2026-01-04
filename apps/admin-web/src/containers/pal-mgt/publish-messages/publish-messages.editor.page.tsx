import { CloseOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { CreatePublishMessageDto } from "@haivivi/pal-sdk-ts";
import { Button, Col, Form, Input, message, Row, Space } from "antd";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

import { MarkdownEditor } from "src/components/markdown-editor/editor";
import {
  publishMessageApiErrorMap,
  PublishMessageResourceTypeSelector,
  PublishMessageTypeSelector,
} from "src/features/publish-message";
import { useApi } from "src/lib/react-api";
import { validateMongoId } from "src/lib/validate";
import { ApiError, pal, passPalApiErrors } from "src/services";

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

const PublishMessageEditorPage = () => {
  const nav = useNavigate();
  const [form] = Form.useForm();

  const onSuccess = () => {
    message.success("创建成功");
    nav("/pal/messages/publish-messages");
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, publishMessageApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createPulbishMessage] = useApi(pal.createPublishMessage, { onSuccess, onFailure });
  const handleFinished = (values: CreatePublishMessageDto) => {
    if (values.resources && values.resources.length !== 0) {
      const combine = values.resources.map((resource) => resource.id + resource.type);
      if (combine.length !== new Set(combine).size) {
        message.error("资源存在重复条目,请删除重复值后再进行发布");
        return;
      }
    }
    createPulbishMessage({ body: { ...values } });
  };
  const loading = createState.loading;

  return (
    <>
      <Header>
        <div className="title">{"新建通知"}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: "50%" }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinished}
        >
          <Form.Item
            label="标题"
            name="title"
            rules={[
              { required: true, message: "请输入标题" },
              { max: 20, message: "输入内容应在20字以内" },
            ]}
          >
            <Input.TextArea placeholder="通知标题,20字以内" allowClear />
          </Form.Item>

          <Form.Item label="类型" name="type" rules={[{ required: true, message: "请选择类型" }]}>
            <PublishMessageTypeSelector placeholder="请选择" />
          </Form.Item>

          <Form.Item
            label="副标题"
            name="subtitle"
            rules={[
              { required: true, message: "请输入副标题" },
              { max: 40, message: "输入内容应在40字以内" },
            ]}
          >
            <Input.TextArea placeholder="通知副标题，40字以内" allowClear />
          </Form.Item>

          <Form.Item
            label={
              <>
                <>通知内容(txt)</>
                <div style={{ marginLeft: 4, color: "rgba(0,0,0,0.25" }}>(选填)</div>
              </>
            }
            name="contentTxt"
          >
            <Input.TextArea placeholder="请填写通知内容" rows={4} />
          </Form.Item>

          <Form.Item
            label={
              <>
                <>通知内容(md)</>
                <div style={{ marginLeft: 4, color: "rgba(0,0,0,0.25" }}>(选填)</div>
              </>
            }
            name="contentMd"
          >
            <MarkdownEditor placeholder="请填写通知内容" />
          </Form.Item>

          <Form.Item
            label={
              <>
                <>URL</>
                <div style={{ marginLeft: 4, color: "rgba(0,0,0,0.25" }}>(选填)</div>
              </>
            }
            name="url"
          >
            <Input allowClear />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>资源</>
                <div style={{ marginLeft: 4, color: "rgba(0,0,0,0.25" }}>(选填)</div>
              </>
            }
            tooltip={{ title: "选择资源类型后输入id", icon: <InfoCircleOutlined /> }}
          >
            <Form.List name="resources">
              {(subFields, subOpt) => {
                return (
                  <div style={{ display: "flex", flexDirection: "column", rowGap: 4, justifyContent: "start" }}>
                    {subFields.map((subField) => (
                      <Row key={subField.key} gutter={8} align="top">
                        <Col span={8}>
                          <Form.Item
                            name={[subField.name, "type"]}
                            rules={[{ required: true, message: "请选择资源类型" }]}
                          >
                            <PublishMessageResourceTypeSelector
                              popupMatchSelectWidth={false}
                              style={{ width: "100%" }}
                            />
                          </Form.Item>
                        </Col>
                        <Col span={15}>
                          <Form.Item
                            name={[subField.name, "id"]}
                            rules={[
                              { required: true, message: "请输入id" },
                              { validator: validateMongoId, message: "请输入有效的id" },
                            ]}
                          >
                            <Input placeholder="请输入id" />
                          </Form.Item>
                        </Col>
                        <Col span={1}>
                          <CloseOutlined
                            style={{ marginTop: 10 }}
                            onClick={() => {
                              subOpt.remove(subField.name);
                            }}
                          />
                        </Col>
                      </Row>
                    ))}
                    <Button type="link" onClick={() => subOpt.add()} style={{ width: 48 }}>
                      + 增加
                    </Button>
                  </div>
                );
              }}
            </Form.List>
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={createState.loading}>
                发布
              </Button>

              <Button
                disabled={loading}
                type="default"
                onClick={() => {
                  nav(-1);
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

export default PublishMessageEditorPage;
