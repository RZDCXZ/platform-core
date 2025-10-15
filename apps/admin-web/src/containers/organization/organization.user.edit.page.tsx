import { CreateUserDto } from '@haivivi/auth-sdk-ts';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { MultiSourceUploader, MultiSourceUploadFile } from 'src/components/uploader';
import { UserApiErrorMap, useUser } from 'src/features/admin-user';
import { NamespaceCascaderSelect } from 'src/features/namespace';
import { PhoneNumber, PhoneNumberInput } from 'src/features/phone';
import { RoleSelect } from 'src/features/role';
import { useSearch } from 'src/hook/search';
import { useApi } from 'src/lib/react-api';
import { ApiError, auth, passAuthApiErrors } from 'src/services';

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

const OrganizationUserEditPage: React.FC = () => {
  const nav = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [form] = Form.useForm();
  const [search] = useSearch<any>();
  const [{ result: user, fetched, error }] = useUser(params.id);

  const isEdit = !location.pathname.endsWith('new');

  const initialValues = isEdit
    ? {
        ...user,
        phoneNumber: { dialingPrefix: user?.dialingPrefix, phone: user?.phone } as PhoneNumber,
        ns_scope: user?.ns.split('/')[0],
      }
    : { phoneNumber: { dialingPrefix: undefined, phone: undefined } as PhoneNumber, ns_scope: search.ns_scope };

  const onSuccess = () => {
    if (isEdit) {
      message.success('编辑成功');
      nav(`/organization/user/${params.id}/info`, {
        replace: true,
      });
    } else {
      message.success('创建成功');
      nav(
        `/organization?scope=${initialValues.ns_scope}&ns_scope=${initialValues.ns_scope}&ns=${initialValues.ns_scope}`,
        { replace: true }
      );
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passAuthApiErrors(err, UserApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createUser] = useApi(auth.createUser, { onSuccess, onFailure });
  const [updateState, updateUser] = useApi(auth.updateUser, { onSuccess, onFailure });

  const handleFinished = (
    values: CreateUserDto & {
      phoneNumber?: {
        dialingPrefix?: string;
        phone?: string;
      };
    }
  ) => {
    const requestParams = values;
    if (values?.phoneNumber?.dialingPrefix) {
      requestParams.dialingPrefix = values.phoneNumber.dialingPrefix;
    } else {
      requestParams.dialingPrefix = '';
    }
    if (values?.phoneNumber?.phone) {
      requestParams.phone = values.phoneNumber.phone;
    } else {
      requestParams.phone = '';
    }
    delete requestParams.phoneNumber;
    if (isEdit) {
      updateUser({
        userId: params.id,
        body: requestParams,
      });
    } else {
      createUser({
        body: requestParams,
      });
    }
  };

  const loading = createState.loading || updateState.loading;

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="用户" />;
    }
  }

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑用户' : '创建用户'}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValues}
        >
          <Form.Item
            label={
              <>
                <>头像</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="avatar"
          >
            <MultiSourceUploader
              onlyUrl={false}
              onError={(error) => {
                message.warning(error);
              }}
              onChange={(newValue: MultiSourceUploadFile) => {
                form.setFieldsValue({ avatar: newValue ? newValue.url : '' });
              }}
              dir={uploadPaths.userProfile.avatar(params.id)}
              maxFiles={1}
              fileType="image"
            />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>用户名</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="username"
            rules={[
              {
                validator: (_, value) => {
                  if (!value || /^[a-zA-Z][a-zA-Z0-9_.-]{2,63}$/.test(value)) {
                    return Promise.resolve();
                  }
                  return Promise.reject('必须英文字母开头，可以包含数字和下划线');
                },
              },
            ]}
          >
            <Input placeholder="用户名需以字母开头,只能包含英文字母、数字、下划线" autoComplete="off" allowClear />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>昵称</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="nickname"
          >
            <Input placeholder="请输入昵称" autoComplete="off" allowClear />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>手机号</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="phoneNumber"
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (value.dialingPrefix && !/^\+\d{1,4}$/.test(value.dialingPrefix)) {
                    return Promise.reject(new Error('区号格式不正确！'));
                  }
                  if (value.phone && !/^[0-9]+$/i.test(value.phone)) {
                    return Promise.reject(new Error('手机号格式不正确！'));
                  }
                  if (!value.phone && value.dialingPrefix) {
                    return Promise.reject(new Error('请填写手机号'));
                  }
                  if (!value.dialingPrefix && value.phone) {
                    return Promise.reject(new Error('请填写区号'));
                  }
                  return Promise.resolve();
                },
              }),
            ]}
          >
            <PhoneNumberInput placeholder={['区号', '请填写手机号']} />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>邮箱</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="email"
            rules={[
              {
                validator: (_, value) => {
                  if (value && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) {
                    return Promise.reject('邮箱格式不正确！');
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input placeholder="请输入邮箱" autoComplete="off" allowClear />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>密码</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="password"
          >
            <Input.Password placeholder="填写密码" autoComplete="off" allowClear />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>确认密码</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="checkPassword"
            dependencies={['password']}
            rules={[
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!getFieldValue('password')) {
                    return Promise.resolve();
                  }
                  if (getFieldValue('password') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password placeholder="请再次输入密码" autoComplete="off" allowClear />
          </Form.Item>
          <Form.Item label="分组" name="ns" rules={[{ required: true, message: '请选择所属分组' }]}>
            <NamespaceCascaderSelect parentScope={[initialValues.ns_scope]} placeholder="请选择分组" />
          </Form.Item>
          <Form.Item
            label={
              <>
                <>角色</>
                <div style={{ marginLeft: 4, color: 'rgba(0,0,0,0.25' }}>(选填)</div>
              </>
            }
            name="roles"
          >
            <RoleSelect placeholder="请选择角色" />
          </Form.Item>
          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                保存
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

export default OrganizationUserEditPage;
