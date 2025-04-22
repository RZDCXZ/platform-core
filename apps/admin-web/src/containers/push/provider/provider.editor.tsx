import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, message, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { ProjectSelect } from 'src/features/push/project';
import {
  apiErrorMap,
  createProvider,
  getProvider,
  Provider,
  ProviderTypeSelect,
  updateProvider,
} from 'src/features/push/provider';
import { ApiError, passPushApiErrors } from 'src/services';

const ProviderEditor: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [data, setData] = useState<Provider>();

  const [loading, setLoading] = useState<boolean>(false);
  const isEdit = !location.pathname.endsWith('new');

  const getProvidersDetail = async () => {
    setLoading(true);
    const res = await getProvider(params.id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    isEdit && getProvidersDetail();
  }, []);
  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      navigate(`/push/providers/${params.id}/info`, { replace: true });
    } else {
      navigate('/push/providers', { replace: true });
    }
  };
  const onFailure = (err: ApiError) => {
    const ne = passPushApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) =>
        form.setFields([{ name: key.includes('.') ? key.split('.') : key, errors: [ne.message[key]] }])
      );
    } else {
      message.error(ne.message as string);
    }
  };
  const handleFinished = async (values: any) => {
    const processedValues = {
      ...values,
    };
    if (isEdit) {
      try {
        await updateProvider(params.id, processedValues);
        onSuccess();
      } catch (error) {
        onFailure(error as ApiError);
      }
    } else {
      try {
        await createProvider({
          ...processedValues,
          status: 'ACTIVE',
        });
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
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑提供商' : '创建提供商'}</div>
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
          <InFoTitle>基本信息</InFoTitle>
          <Form.Item label="提供商名称" name="name" rules={[{ required: true, message: '请输入提供商名称' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="所属项目" name="projectId" rules={[{ required: true, message: '请选择所属项目' }]}>
            <ProjectSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商类型" name="type" rules={[{ required: true, message: '请选择提供商类型' }]}>
            <ProviderTypeSelect placeholder="请选择" allowClear />
          </Form.Item>
          <Form.Item label="提供商代码" name="code" rules={[{ required: true, message: '请输入提供商代码' }]}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Divider></Divider>
          <InFoTitle>
            <div>认证信息</div>
          </InFoTitle>
          <Form.Item label="应用秘钥 Key" name={['auth', 'appKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用秘钥 Secret" name={['auth', 'appSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="应用 ID" name={['auth', 'appId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="主密钥" name={['auth', 'masterSecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问秘钥 ID" name={['auth', 'accessKeyId']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="访问秘钥 Secret" name={['auth', 'accessKeySecret']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="服务器秘钥" name={['auth', 'serverKey']}>
            <Input placeholder="请输入" allowClear />
          </Form.Item>
          <Form.Item label="">
            <TableHeader>
              <div className="type">证书类型</div>
              <div className="content">证书内容</div>
              <div className="password">证书密码</div>
              <div className="env">环境</div>
            </TableHeader>
          </Form.Item>
          <Form.Item label="" name={['auth', 'certificates']} rules={[{ required: true }]}>
            <Form.List name={['auth', 'certificates']}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                      <Form.Item
                        {...field}
                        name={[field.name, 'type']}
                        rules={[{ required: true, message: '请输入证书类型' }]}
                      >
                        <Input placeholder="证书类型" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'content']}
                        rules={[{ required: true, message: '请输入证书内容' }]}
                      >
                        <Input placeholder="证书内容" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'password']}>
                        <Input placeholder="证书密码" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <Form.Item {...field} name={[field.name, 'environment']}>
                        <Input placeholder="环境" allowClear style={{ width: 200 }} />
                      </Form.Item>
                      <MinusCircleOutlined onClick={() => remove(field.name)} />
                    </Space>
                  ))}
                  <Form.Item>
                    <Button type="link" onClick={() => add()} icon={<PlusOutlined />}>
                      新增
                    </Button>
                  </Form.Item>
                </>
              )}
            </Form.List>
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
                    navigate(`/push/providers/${params.id}/info`, { replace: true });
                  } else {
                    navigate('/push/providers', { replace: true });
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

export default ProviderEditor;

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
  position: relative;
`;
const TableHeader = styled.div`
    width: 830px;
    display: flex;
    background-color: #f0f0f0;
    padding: 4px 10px;
    justify-content: space-around;
  }
`;
const InFoTitle = styled.div`
    width: 800px;
    display: flex;
    padding: 4px 10px;
    margin: 50px 0 20px;
    justify-content: center;
    font-weight: bold;
  }
`;
const Divider = styled.div`
  border: 1px solid #ccc;
  width: 100%;
  position: absolute;
  right: 0;
`;
