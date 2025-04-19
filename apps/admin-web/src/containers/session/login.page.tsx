import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input } from 'antd';
import { fadeIn, zoomIn } from 'react-animations';
import { useNavigate } from 'react-router-dom';
import { keyframes, styled } from 'styled-components';

import BackgroundImage from 'src/assets/login-background.png';
import LogoImage from 'src/assets/logo-text.svg';
import { ROOT_NS } from 'src/config';
import { useApi } from 'src/lib/react-api';
import { login } from 'src/services';

type FieldType = {
  username?: string;
  password?: string;
  server?: string;
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [{ loading, error }, callLogin] = useApi(login, {
    onSuccess: () => navigate('/'),
  });

  const handleLogin = (values: FieldType) =>
    callLogin({
      body: { login: values.username, password: values.password, scope: ROOT_NS },
    });

  return (
    <div style={{ background: `linear-gradient(to bottom, #00bafb 50%, transparent 50%)` }}>
      <Container>
        <div style={{ marginTop: '-87px' }}>
          <Top>
            <img src={LogoImage} style={{ width: 200 }} alt="logo" />
          </Top>
          <Bottom>
            {error && (
              <Alert
                message="用户名或密码错误，请重新输入。"
                type="error"
                closable
                style={{ width: '417px', marginBottom: 18 }}
              />
            )}
            <Form
              autoComplete="off"
              requiredMark={false}
              style={{
                width: '417px',
                background: '#FFFFFF',
                boxShadow: '0px 10px 20px 0px rgba(29,77,111,0.06)',
                borderRadius: '20px',
                padding: '46px 50px',
              }}
              onFinish={handleLogin}
            >
              <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                <Input
                  style={{ width: '316px', height: '45px', border: '1px solid #E5E5E5', borderRadius: '4px' }}
                  size="large"
                  placeholder="用户名"
                  prefix={<UserOutlined />}
                  disabled={loading}
                />
              </Form.Item>
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password
                  style={{ width: '316px', height: '45px', border: '1px solid #E5E5E5', borderRadius: '4px' }}
                  placeholder="密码"
                  prefix={<LockOutlined />}
                  size="large"
                  disabled={loading}
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  size="large"
                  type="primary"
                  style={{ width: '316px', height: '45px', border: '1px solid #00bafb', borderRadius: '4px' }}
                  htmlType="submit"
                  loading={loading}
                >
                  登录
                </Button>
              </Form.Item>
              <div style={{ color: '#00B7FB', marginTop: '18px', fontSize: '12px', cursor: 'pointer' }}>忘记密码</div>
            </Form>
          </Bottom>
        </div>
      </Container>
    </div>
  );
}

const Top = styled.div`
  margin-bottom: 43px;
`;

const Bottom = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  .ant-form-item-explain-error {
    text-align: start;
  }
  .ant-input-affix-wrapper {
    .ant-input-prefix {
      svg {
        color: #d9d9d9;
      }
    }
    input::placeholder {
      color: #d9d9d9;
    }
  }
`;

const zoomInAnimation = keyframes`${zoomIn}`;
const fadeInAnimation = keyframes`${fadeIn}`;

const Container = styled.div`
  width: 100%;
  height: 100vh;
  overflow: hidden;
  background: url(${BackgroundImage}) no-repeat;
  background-size: auto 50%;
  background-position: top center;
  text-align: center;
  display: flex;
  justify-content: center;
  align-items: center;
  animation: 2s ${fadeInAnimation};

  button {
    animation: 1.5s ${zoomInAnimation};
  }
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus,
  input:-webkit-autofill:active {
    transition: background-color 5000s ease-in-out 0s;
  }
  input:-moz-placeholder {
    transition: background-color 5000s ease-in-out 0s;
  }
`;
