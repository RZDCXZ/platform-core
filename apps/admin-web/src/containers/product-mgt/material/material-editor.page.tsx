import { CreateMaterialDto } from '@haivivi/pms-sdk-ts';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, DatePicker, Form, Input, message, Space, Spin } from 'antd';
import dayjs from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { CommonUploader } from 'src/components/uploader';
import {
  materialApiErrorMap,
  MaterialColorSelect,
  MaterialTextureSelect,
  MaterialTypeSelect,
  useMaterial,
} from 'src/features/material';
import { useApi } from 'src/lib/react-api';
import { ApiError, passPalApiErrors, pms } from 'src/services';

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

const MaterialEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: material, fetched, error }] = useMaterial(params.id);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/product-mgt/materials/materials/info/${params.id}`, { replace: true });
    } else {
      navigate('/product-mgt/materials/materials', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, materialApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createMaterial] = useApi(pms.createMaterial, { onSuccess, onFailure });
  const [updateState, updateMaterial] = useApi(pms.updateMaterial, { onSuccess, onFailure });

  const handleFinished = (values: CreateMaterialDto) => {
    if (isEdit) {
      updateMaterial({
        materialId: params.id,
        body: { ...values },
      });
    } else {
      createMaterial({
        body: { ...values, archived: false },
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="物料" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? material : { weekday: dayjs(), week: dayjs().diff('2023-12-31', 'weeks') };

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑物料' : '新建物料'}</div>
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
          <Form.Item label="物料名" name="name" rules={[{ required: true, message: '请填写物料名' }]}>
            <Input placeholder="请填写物料名" />
          </Form.Item>
          <Form.Item hidden={!isEdit} label="物料号" name="code">
            <Input disabled placeholder="请填写物料号" />
          </Form.Item>
          <Form.Item hidden={isEdit} label="分类" name="type" rules={[{ required: true, message: '请选择物料分类' }]}>
            <MaterialTypeSelect placeholder="请选择物料分类" />
          </Form.Item>
          <Form.Item
            hidden={isEdit}
            label="材质"
            name="texture"
            rules={[{ required: true, message: '请选择物料材质' }]}
          >
            <MaterialTextureSelect placeholder="请选择物料材质" />
          </Form.Item>
          <Form.Item hidden={isEdit} label="颜色" name="color" rules={[{ required: true, message: '请选择物料颜色' }]}>
            <MaterialColorSelect placeholder="请选择物料颜色" />
          </Form.Item>
          <Form.Item hidden={isEdit} label="周次日期" style={{ marginBottom: 0 }}>
            <Form.Item
              name="weekday"
              rules={[{ required: !isEdit, message: '请选择周次日期' }]}
              style={{ display: 'inline-block', width: 'calc(50% - 8px)' }}
            >
              <DatePicker
                disabledDate={(current) => {
                  return current && current < dayjs('2023-12-31').endOf('day');
                }}
                onChange={(val) => {
                  form.setFieldValue('weekday', val);
                  form.setFieldValue('week', dayjs(val).diff('2023-12-31', 'weeks'));
                }}
              />
            </Form.Item>
            <Form.Item name="week" style={{ display: 'inline-block', width: 'calc(50% - 8px)' }} label="周次">
              <Input disabled placeholder="请先选择周次日期" />
            </Form.Item>
          </Form.Item>

          <Form.Item name="description" label="规格描述">
            <Input.TextArea rows={4} placeholder="请输入规格描述" />
          </Form.Item>
          <Form.Item name="picture" label="物料图片">
            <CommonUploader dir={uploadPaths.material.picture(isEdit ? params.id : undefined)} maxFiles={1} />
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
                    navigate(`/product-mgt/materials/materials/info/${params.id}`, { replace: true });
                  } else {
                    navigate('/product-mgt/materials/materials', { replace: true });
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

export default MaterialEditorPage;
