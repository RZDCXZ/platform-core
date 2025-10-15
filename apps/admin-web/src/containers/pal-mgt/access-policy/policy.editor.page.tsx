import { CreateAccessPolicyDto } from '@haivivi/pal-sdk-ts';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, InputNumber, message, Space, Spin } from 'antd';
import { isMongoId } from 'class-validator';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { CommonUploader } from 'src/components/uploader';
import {
  accessPolicyApiErrorMap,
  toAccessPolicyResourceTypeText,
  toAccessPolicyScopeLevelText,
  useAccessPolicy,
} from 'src/features/access-policy/crud';
import { ResourceTypeSelector, ScopeLevelSelector } from 'src/features/access-policy/form';
import { useApi } from 'src/lib/react-api';
import { ApiError, pal, passPalApiErrors } from 'src/services';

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

const PolicyEditorPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: accessPolicy, fetched, error }] = useAccessPolicy(params.id);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/pal/access-policy/${params.id}`, { replace: true });
    } else {
      navigate('/pal/access-policy', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, accessPolicyApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => {
        form.setFields([{ name: key, errors: [ne.message[key]] }]);
      });
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createAccessPolicy] = useApi(pal.createAccessPolicy, { onSuccess, onFailure });
  const [updateState, updateAccessPolicy] = useApi(pal.updateAccessPolicy, { onSuccess, onFailure });

  const handleFinished = (values: CreateAccessPolicyDto) => {
    if (isEdit) {
      updateAccessPolicy({
        accessPolicyId: params.id,
        body: values,
      });
    } else {
      createAccessPolicy({
        body: values,
      });
    }
  };

  const [form] = Form.useForm();

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="访问策略" />;
    }
  }

  const loading = createState.loading || updateState.loading;
  const initialValue = isEdit ? accessPolicy : {};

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
                  if (scopeLevel === 'USER' || scopeLevel === 'VIRTUAL_DEVICE' || scopeLevel === 'DEVICE') {
                    if (!isMongoId(value)) {
                      return Promise.reject(new Error(`请输入有效的${toAccessPolicyScopeLevelText(scopeLevel)}ID`));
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
                    return Promise.reject(new Error(`请输入有效的${toAccessPolicyResourceTypeText(resourceType)}ID`));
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

          {/* <Form.Item label="筛选参数" name="filters">
            <Input placeholder="请输入筛选参数" allowClear />
          </Form.Item> */}

          <Form.Item label="显示名称" name="displayName">
            <Input placeholder="请输入显示名称" allowClear />
          </Form.Item>

          <Form.Item label="描述" name="discription">
            <Input placeholder="请输入描述" allowClear />
          </Form.Item>

          <Form.Item label="缩略图" name="thumbnail">
            <CommonUploader
              dir={uploadPaths.accessPolicy.thumbnail(isEdit ? params?.id : undefined)}
              maxFiles={1}
            />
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
                    navigate(`/pal/access-policy/${params.id}`, { replace: true });
                  } else {
                    navigate('/pal/access-policy', { replace: true });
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

export default PolicyEditorPage;
