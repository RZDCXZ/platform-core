import { CreateCampaignDto, PlanChannel } from "@haivivi/pal-sdk-ts";
import { Button, DatePicker, Form, Input, InputNumber, message, Space, Spin } from "antd";
import dayjs from "dayjs";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { campaignApiErrorMap, GtmLabelsSelect, useCampaign } from "src/features/campaigns";
import { PlanSelect } from "src/features/plan";
import { useApi } from "src/lib/react-api";
import { ApiError, pal, passPalApiErrors } from "src/services";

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

const CampaignEditorPage = () => {
  const nav = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const { id } = useParams();

  const isEdit = !location.pathname.endsWith("new");

  const [{ result: campaign, fetched, error }] = useCampaign(id);

  const onSuccess = () => {
    message.success(isEdit ? "编辑成功" : "创建成功");

    if (isEdit) {
      nav(`/pal/gtm/campaigns/${id}`, { replace: true });
    } else {
      nav("/pal/gtm/campaigns", { replace: true });
    }
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, campaignApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createCampaign] = useApi(pal.createCampaign, { onSuccess, onFailure });
  const [updateState, updateCampaign] = useApi(pal.updateCampaign, { onSuccess, onFailure });

  const handleFinished = (values: CreateCampaignDto) => {
    if (!isEdit) {
      createCampaign({ body: values });
    } else {
      updateCampaign({
        campaignId: id,
        body: values,
      });
    }
  };
  const loading = createState.loading || updateState.loading;

  if (isEdit) {
    // 请求未结束
    if (!fetched) return <Spin />;
    // 请求结束但没有数据
    if (error) {
      return <ErrorBoundary error={error} resourceName="促销" />;
    }
  }

  const initialValue = isEdit
    ? {
        ...campaign,
        planId: campaign.freePlan.id,
        quantity: campaign.freePlan.quantity,
        expireAt: dayjs(campaign.expireAt),
      }
    : {};

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑促销" : "新建促销"}</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          initialValues={initialValue}
          form={form}
          style={{ width: "50%" }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinished}
        >
          <Form.Item label="促销名" name="name" rules={[{ required: true, message: "请输入促销名" }]}>
            <Input placeholder="促销名" allowClear />
          </Form.Item>

          <Form.Item label="gtm标记" name="gtmLabels">
            <GtmLabelsSelect placeholder="gtm标记" />
          </Form.Item>

          <Form.Item label="套餐" name="planId" rules={[{ required: true, message: "请选择套餐" }]}>
            <PlanSelect channels={[PlanChannel.DEVICE_GIFT_CARD]} placeholder="套餐" />
          </Form.Item>

          <Form.Item label="数量" name="quantity" rules={[{ required: true, message: "请输入数量" }]}>
            <InputNumber placeholder="数量" min={1} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="兑换截止日期" name="expireAt" rules={[{ required: true, message: "请选择兑换截止日期" }]}>
            <DatePicker showTime placeholder="兑换截止日期" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={createState.loading}>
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

export default CampaignEditorPage;
