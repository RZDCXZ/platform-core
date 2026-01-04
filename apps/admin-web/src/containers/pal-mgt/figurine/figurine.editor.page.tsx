import { CreateFigurineDto } from "@haivivi/pal-sdk-ts";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Space, Spin } from "antd";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { MediaAssetsUploader } from "src/components/uploader";
import { figurineApiErrorMap, useFigurine } from "src/features/figurine";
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

const FigurineEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: figurine, fetched, error }] = useFigurine(params.id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/pal/setting/characters/figurines/${params.id}`, { replace: true });
    } else {
      navigate("/pal/setting/characters/figurines", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, figurineApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createFigurine] = useApi(pal.createFigurine, { onSuccess, onFailure });
  const [updateState, updateFigurine] = useApi(pal.updateFigurine, { onSuccess, onFailure });

  const handleFinished = (values: CreateFigurineDto) => {
    if (isEdit) {
      updateFigurine({
        figurineId: params.id,
        body: { ...values, figure: form.getFieldValue(["figure"]) },
      });
    } else {
      createFigurine({
        body: { ...values, figure: form.getFieldValue(["figure"]) },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="小塑像" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit
    ? {
        ...figurine,
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑小塑像" : "创建小塑像"}</div>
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
          {!isEdit && (
            <Form.Item
              label="角色 ID"
              name="characterId"
              rules={[
                { required: true, message: "请填写角色 ID" },
                { validator: validateMongoId, message: "请输入有效的角色 ID" },
              ]}
            >
              <Input placeholder="请填写角色 ID" />
            </Form.Item>
          )}
          <Form.Item label="小塑像名称:" name="name">
            <Input placeholder="请输入小塑像名称" allowClear />
          </Form.Item>
          <MediaAssetsUploader
            dir={uploadPaths.figurine.mediaAsset.figure(params.id)}
            label="小塑像形象"
            fieldName={["figure"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.figurine.mediaAsset.cover(params.id)}
            label="小塑像封面"
            fieldName={["cover"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.figurine.mediaAsset.avatar(params.id)}
            label="小塑像头像"
            fieldName={["avatar"]}
            form={form}
          />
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
                    navigate(`/pal/setting/characters/figurines/${params.id}`, { replace: true });
                  } else {
                    navigate("/pal/setting/characters/figurines", { replace: true });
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

export default FigurineEditorPage;
