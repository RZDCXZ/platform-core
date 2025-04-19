import { CreateDeviceGiftCardDto } from '@haivivi/pal-sdk-ts';
import { Button, DatePicker, Form, Input, message, Space, Spin } from 'antd';
import dayjs from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import ErrorBoundary from 'src/components/error-boundary';
import { CampaignSelect } from 'src/features/campaigns';
import { deviceGiftCardApiErrorMap, DgcTagsSelect, useDeviceGiftCard } from 'src/features/device-gift-card';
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

const DeviceGiftCardEditorPage = () => {
  const nav = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const { id } = useParams();

  const isEdit = !location.pathname.endsWith('new');

  const [{ result: deviceGiftCard, fetched, error }] = useDeviceGiftCard(id);

  const onSuccess = () => {
    message.success(isEdit ? '编辑成功' : '创建成功');

    if (isEdit) {
      nav(`/pal/gtm/device-gift-cards/${id}`, { replace: true });
    } else {
      nav('/pal/gtm/device-gift-cards', { replace: true });
    }
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, deviceGiftCardApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createDeviceGiftCard] = useApi(pal.createDeviceGiftCard, { onSuccess, onFailure });
  const [updateState, updateDeviceGiftCard] = useApi(pal.updateDeviceGiftCard, { onSuccess, onFailure });

  const handleFinished = (values: CreateDeviceGiftCardDto) => {
    const { code } = values;
    if (!isEdit) {
      createDeviceGiftCard({ body: { ...values, code: `DGC${code}` } });
    } else {
      updateDeviceGiftCard({
        deviceGiftCardId: id,
        body: {
          ...values,
          code: `DGC${code}`,
        },
      });
    }
  };
  const loading = createState.loading || updateState.loading;

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="礼品卡" />;
    }
  }

  const initialValue = isEdit
    ? {
        ...deviceGiftCard,
        campaignId: deviceGiftCard.campaign?.id,
        expireAt: dayjs(deviceGiftCard.expireAt),
        code: deviceGiftCard.code.slice(-12),
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? '编辑设备礼品卡' : '新建设备礼品卡'}</div>
      </Header>
      <Body>
        <Form
          disabled={loading || (isEdit && !!deviceGiftCard.useAt)}
          initialValues={initialValue}
          form={form}
          style={{ width: '50%' }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinished}
        >
          <Form.Item label="促销名" name="campaignId" rules={[{ required: true, message: '请选择促销' }]}>
            <CampaignSelect placeholder="促销名" allowClear />
          </Form.Item>

          <Form.Item
            label="code"
            name="code"
            rules={[
              { required: true, message: '请输入code' },
              {
                pattern: /^[3-9A-Y]{12}$/, // 3456789ABCDEFGHJKMNPQRSTUVWXY 12位
                message: '格式有误，请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
              },
            ]}
          >
            <Input prefix="DGC-" placeholder="code" style={{ width: '100%' }} />
          </Form.Item>

          {isEdit && (
            <Form.Item label="兑换截止日期" name="expireAt" rules={[{ required: true, message: '请选择兑换截止日期' }]}>
              <DatePicker showTime placeholder="兑换截止日期" style={{ width: '100%' }} />
            </Form.Item>
          )}

          <Form.Item label="标签" name="tags">
            <DgcTagsSelect placeholder="标签" />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                确定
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

export default DeviceGiftCardEditorPage;
