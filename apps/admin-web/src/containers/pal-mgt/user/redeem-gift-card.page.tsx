import { DeviceGiftCard } from '@haivivi/pal-sdk-ts';
import { Button, Col, Form, message, Row, Space } from 'antd';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { DeviceGiftCardApiErrorMap } from 'src/features/device-gift-card/error-code';
import { AsyncDeviceGiftCardSelect } from 'src/features/device-gift-card/form';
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

type Campaign = {
  promotion: string; // 促销
  freePlan: string; // 套餐
};

export default function RedeemGiftCardPage() {
  const [, getPlan] = useApi(pal.getPlan);
  const [form] = Form.useForm();
  const nav = useNavigate();
  const { id: uid } = useParams(); // 从 URL 参数中获取 uid
  const [campaign, setCampaign] = useState<Campaign>({ promotion: '', freePlan: '' });
  const [errorMessage, setErrorMessage] = useState('');

  const onSuccess = () => {
    message.success('礼品卡兑换成功');
    // 清空表单
    form.resetFields();
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, DeviceGiftCardApiErrorMap);
    setErrorMessage(ne?.message[ne?.keys[0]] || '兑换失败');
  };

  const [{ loading }, redeemMembershipByCode] = useApi(pal.redeemMembershipByCode, { onSuccess, onFailure });

  const handleFinished = async (values) => {
    try {
      await redeemMembershipByCode({
        body: {
          uid,
          code: values.code,
        },
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleSelectGiftCard = async (value: string, option: DeviceGiftCard) => {
    const plan = await getPlan({ planId: option.campaign?.freePlan?.id });
    setCampaign({ promotion: option.campaign?.name, freePlan: plan?.name });
    setErrorMessage('');
  };

  return (
    <>
      <Header>
        <div className="title">兑换礼品卡</div>
      </Header>
      <Body>
        <Form
          form={form}
          onFinish={handleFinished}
          style={{ width: 600 }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="礼品卡code" name="code" rules={[{ required: true, message: '请选择礼品卡' }]}>
            <AsyncDeviceGiftCardSelect placeholder="请选择" onSelect={handleSelectGiftCard} />
          </Form.Item>

          <Row style={{ marginBottom: '24px' }}>
            <Col span={6} style={{ textAlign: 'right' }}>
              <span>促销：</span>
            </Col>
            <Col span={18}>
              <span style={{ color: '#A2A2A2', paddingLeft: '10px' }}>{campaign.promotion || '--'}</span>
            </Col>
          </Row>
          <Row style={{ marginBottom: '24px' }}>
            <Col span={6} style={{ textAlign: 'right' }}>
              <span>套餐：</span>
            </Col>
            <Col span={18}>
              <span style={{ color: '#A2A2A2', paddingLeft: '10px' }}>{campaign.freePlan || '--'}</span>
            </Col>
          </Row>

          <Form.Item wrapperCol={{ offset: 6, span: 18 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading} disabled={!!errorMessage}>
                兑换
              </Button>
              <Button type="default" onClick={() => nav(-1)}>
                取消
              </Button>
            </Space>
          </Form.Item>
          {errorMessage && (
            <Form.Item wrapperCol={{ offset: 6, span: 18 }} style={{ marginTop: '-20px' }}>
              <span style={{ color: 'red' }}>兑换失败。错误反馈：{errorMessage}</span>
            </Form.Item>
          )}
        </Form>
      </Body>
    </>
  );
}
