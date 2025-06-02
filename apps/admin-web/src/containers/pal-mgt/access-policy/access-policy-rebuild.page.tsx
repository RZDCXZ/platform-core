import { Button, Form, Input, message, Space } from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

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

export default function FigurineCardRedeemPage() {
  const [form] = Form.useForm();
  const nav = useNavigate();
  const { id: figurineCardId } = useParams();
  const [errorMessage, setErrorMessage] = useState('');

  const onSuccess = () => {
    message.success('重建成功');
    // 清空表单
    form.resetFields();
    nav(`/pal/gtm/figurine-cards/${figurineCardId}/info`);
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, {});
    setErrorMessage(ne?.message[ne?.keys?.[0]] || ne?.message || 'F 卡兑换失败');
  };

  const [{ loading }, redeemFigurineCard] = useApi(pal.redeemFigurineCard, { onSuccess, onFailure });

  const handleFinished = async (values) => {
    try {
      await redeemFigurineCard({
        searchCriteria: figurineCardId,
        body: {
          uId: values.uid,
        },
      });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <Header>
        <div className="title">重建用户访问策略</div>
      </Header>
      <Body>
        <Form
          form={form}
          onFinish={handleFinished}
          style={{ width: 600 }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="用户 ID" name="uid" rules={[{ required: true, message: '请输入用户 ID' }]}>
            <Input placeholder="请输入" onChange={() => setErrorMessage('')} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} disabled={!!errorMessage}>
                保存
              </Button>
              <Button type="default" onClick={() => nav(-1)}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Body>
    </>
  );
}
