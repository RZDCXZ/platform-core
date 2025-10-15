import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Card, Form, Input, Space } from 'antd';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { CommonUploader } from 'src/components/uploader';
import { useMeInfo } from 'src/features/me';
import { RefreshMeInfo } from 'src/layouts/main';
import { useApi } from 'src/lib/react-api';
import { auth } from 'src/services';

function ProfileEditPage() {
  const [form] = Form.useForm();

  const [{ result: login, loading }] = useMeInfo();

  const [updateState, updateMeInfo] = useApi(auth.updateMyInfo);
  const [refreshLogin] = useContext(RefreshMeInfo);

  const navigate = useNavigate();

  const handleFinish = async (values) => {
    await updateMeInfo({
      body: {
        nickname: values.nickname,
        avatar: values.avatar ? values.avatar : null,
      },
    });

    refreshLogin();

    navigate(-1);
  };

  return (
    <PageBox>
      <Card
        loading={loading}
        title="编辑用户信息"
        styles={{
          body: {
            display: 'flex',
            justifyContent: 'center',
          },
        }}
      >
        {login && (
          <Form
            form={form}
            labelCol={{ span: 4 }}
            wrapperCol={{ span: 20 }}
            style={{
              width: 800,
            }}
            onFinish={handleFinish}
            disabled={updateState.loading}
            initialValues={login}
          >
            <Form.Item
              label="昵称"
              name="nickname"
              rules={[
                {
                  required: true,
                  message: '请输入昵称',
                },
              ]}
            >
              <Input placeholder="请输入" />
            </Form.Item>

            <Form.Item label="头像" name="avatar">
              <CommonUploader dir={uploadPaths.userProfile.avatar(login.id)} maxFiles={1} />
            </Form.Item>

            <Form.Item wrapperCol={{ offset: 4 }}>
              <Space>
                <Button type="primary" htmlType="submit" loading={updateState.loading}>
                  保存
                </Button>

                <Button disabled={updateState.loading} onClick={() => navigate(-1)}>
                  取消
                </Button>
              </Space>
            </Form.Item>
          </Form>
        )}
      </Card>
    </PageBox>
  );
}

const PageBox = styled.div`
  width: 100%;
`;

export default ProfileEditPage;
