import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import { isMongoId } from 'class-validator';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import {
  createResourcePolicy,
  CreateResourcePolicyDto,
  getResourcePolicy,
  ResourcePolicy,
  resourcePolicyApiErrorMap,
  ResourceTypeSelector,
  ScopeLevelSelector,
  toResourcePolicyResourceTypeText,
  toResourcePolicyScopeLevelText,
  updateResourcePolicy,
} from 'src/features/resource-policy';
import { ApiError, passPalApiErrors } from 'src/services';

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

const ResourcePolicyEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<ResourcePolicy>();

  const [loading, setLoading] = useState<boolean>(false);

  const isEdit = !location.pathname.endsWith('new');

  const getResourcePolicyDetail = async () => {
    setLoading(true);
    const res = await getResourcePolicy(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getResourcePolicyDetail();
  }, []);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/portal/resource-policy/${params.id}`, { replace: true });
    } else {
      navigate('/portal/resource-policy', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, resourcePolicyApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        form.setFields([{ name: key, errors: [ne.message[key]] }]);
      });
    } else {
      message.error(ne.message as string);
    }
  };
  const handleFinished = async (values: CreateResourcePolicyDto) => {
    if (isEdit) {
      try {
        await updateResourcePolicy(params.id, values);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createResourcePolicy(values);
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
  const initialValue = isEdit ? data : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑访问策略' : '创建访问策略'}</div>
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
          <Form.Item label="资源标题" name="title">
            <Input placeholder="请输入资源标题" allowClear />
          </Form.Item>

          <Form.Item
            label="范围"
            name="scope"
            dependencies={['scopeLevel']}
            rules={[
              { required: true, message: '请输入范围' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const scopeLevel = getFieldValue('scopeLevel');
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (scopeLevel === 'PARTNER') {
                    if (!isMongoId(value)) {
                      return Promise.reject(new Error(`请输入有效的${toResourcePolicyScopeLevelText(scopeLevel)}ID`));
                    }
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input addonBefore={ScopeLevelSelector(true)} placeholder="请输入范围" allowClear />
          </Form.Item>

          <Form.Item
            label="资源"
            name="resource"
            dependencies={['resourceType']}
            rules={[
              { required: true, message: '请输入资源' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const resourceType = getFieldValue('resourceType');
                  if (!value) {
                    return Promise.resolve();
                  }
                  if (!isMongoId(value)) {
                    return Promise.reject(new Error(`请输入有效的${toResourcePolicyResourceTypeText(resourceType)}ID`));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <Input addonBefore={ResourceTypeSelector(true)} placeholder="请输入资源" allowClear />
          </Form.Item>

          <Form.Item label="展示顺序" name="displayOrder" rules={[{ required: true, message: '请输入展示顺序' }]}>
            <InputNumber placeholder="请输入展示顺序" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item label="显示名称" name="displayName">
            <Input placeholder="请输入显示名称" allowClear />
          </Form.Item>

          <Form.Item label="描述" name="description">
            <Input placeholder="请输入描述" allowClear />
          </Form.Item>

          <Form.Item label="缩略图" name="thumbnail">
            <CommonUploader dir={uploadPaths.resourcePolicy.thumbnail(params.id)} maxFiles={1} />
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
                    navigate(`/portal/resource-policy/${params.id}`, { replace: true });
                  } else {
                    navigate('/portal/resource-policy', { replace: true });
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

export default ResourcePolicyEditorPage;
