import { CreateProductDto } from "@haivivi/pms-sdk-ts";
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, ColorPicker, Form, Input, InputNumber, message, Space, Spin } from "antd";
import { Color } from "antd/es/color-picker";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { CommonUploader, MediaAssetsUploader } from "src/components/uploader";
import { productApiErrorMap, ProductCapatibilitySelect, useProduct } from "src/features/product";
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

const ProductEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: product, fetched, error }] = useProduct(params.id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      navigate(`/product-mgt/products/info/${params.id}`, { replace: true });
    } else {
      navigate("/product-mgt/products", { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, productApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createProduct] = useApi(pms.createProduct, { onSuccess, onFailure });
  const [updateState, updateProduct] = useApi(pms.updateProduct, { onSuccess, onFailure });

  const handleFinished = (values: CreateProductDto) => {
    if (isEdit) {
      updateProduct({
        productId: params.id,
        body: { ...values },
      });
    } else {
      createProduct({
        body: { ...values },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="产品" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? product : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑产品" : "新建产品"}</div>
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
          <Form.Item label="产品名" name="name" rules={[{ required: true, message: "请填写产品名" }]}>
            <Input placeholder="请填写产品名" />
          </Form.Item>

          <Form.Item label="SPU" name="spu">
            <Input placeholder="请填写SPU" />
          </Form.Item>

          <Form.Item label="SKU" name="sku" rules={[{ required: true, message: "请填写SKU" }]}>
            <Input placeholder="请填写SKU" />
          </Form.Item>

          <Form.Item label="物料号" name="code">
            <Input placeholder="请填写物料号" />
          </Form.Item>

          <Form.Item label="型号" name="model">
            <Input placeholder="请填写型号" />
          </Form.Item>

          <Form.Item label="条形编码" name="barcode">
            <Input placeholder="请填写条形编码" />
          </Form.Item>

          <Form.Item label="产品图片" name="picture">
            <CommonUploader dir={uploadPaths.product.picture(isEdit ? product?.id : undefined)} maxFiles={1} />
          </Form.Item>
          <Form.Item label="主题颜色" name="themeCssColor">
            <ColorPicker
              onChange={(color: Color) => form.setFieldValue("themeCssColor", color.toHexString())}
              showText
            />
          </Form.Item>
          <Form.Item label="功能列表" name="capatibilities">
            <ProductCapatibilitySelect placeholder="功能列表" />
          </Form.Item>
          <Form.Item
            label="保修天数"
            name="guaranteeDays"
            rules={[{ type: "integer", min: 1, message: "请输入正整数" }]}
          >
            <InputNumber type="number" placeholder="请填写保修天数，如：365" style={{ width: "100%" }} min={1} />
          </Form.Item>
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.focusIcon(params.id)}
            label="聚焦图标"
            fieldName={["media", "focusIcon"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.icon(params.id)}
            label="图标"
            fieldName={["media", "icon"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.greyIcon(params.id)}
            label="灰色图标"
            fieldName={["media", "greyIcon"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.portrait(params.id)}
            label="正面"
            fieldName={["media", "portrait"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.portraitAlt(params.id)}
            label="45°角"
            fieldName={["media", "portraitAlt"]}
            form={form}
          />
          <MediaAssetsUploader
            dir={uploadPaths.product.mediaAsset.pairing(params.id)}
            label="配对"
            fieldName={["media", "pairing"]}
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
                    navigate(`/product-mgt/products/info/${params.id}`, { replace: true });
                  } else {
                    navigate("/product-mgt/products", { replace: true });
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

export default ProductEditorPage;
