import { CreatePlanDto, PlanChannel, PlanChannelItem } from "@haivivi/pal-sdk-ts";
import { Button, Checkbox, Col, Flex, Form, Input, InputNumber, message, Radio, Row, Space, Spin } from "antd";
// import { InputStatus } from 'antd/es/_util/statusUtils';
import { map } from "lodash";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import styled from "styled-components";

import ErrorBoundary from "src/components/error-boundary";
import { planChannelUiList, planPeriodUiList, planTypeUiList, usePlan } from "src/features/plan";
import { useApi } from "src/lib/react-api";
import { pal } from "src/services";

type EditorValues = CreatePlanDto & {};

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

const PlanEditorPage: React.FC = () => {
  const localtion = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const isEdit = !localtion.pathname.endsWith("new");
  const [form] = Form.useForm();

  const [getState] = usePlan(params.id);

  const backTo = useMemo(() => {
    if (isEdit && params.id) {
      return `/pal/setting/plans/${params.id}`;
    } else {
      return "/pal/setting/plans";
    }
  }, [isEdit, params.id]);

  const onSuccess = (msg: string) => () => {
    message.success(msg);
    navigate(backTo, { replace: true });
  };

  const onFailure = (err: any) => {
    message.error(err.message);
  };
  const [createState, createPlan] = useApi(pal.createPlan, { onSuccess: onSuccess("创建成功"), onFailure });
  const [updateState, updatePlan] = useApi(pal.updatePlan, { onSuccess: onSuccess("编辑成功"), onFailure });

  const [channels, setChannels] = useState<PlanChannelItem[]>([]);

  useEffect(() => {
    if (getState?.result?.id) {
      setChannels(getState.result.channelItems);
    }
  }, [getState?.result?.id]);

  // const checkChannelConfigStatus = useCallback(
  //   (channel: PlanChannel): InputStatus => {
  //     const channelItem = channels.find((item) => item.channel === channel);
  //     if (!channelItem) {
  //       return '';
  //     }
  //     return channelItem.config ? '' : 'error';
  //   },
  //   [channels]
  // );

  const checkChannelsIsValid = useCallback((): boolean => {
    if (!channels.length) {
      return false;
    }
    // const invalidItemIndex = channels.findIndex((item) => !item.channel || !item.config);
    const invalidItemIndex = channels.findIndex((item) => !item.channel);
    return invalidItemIndex < 0;
  }, [channels]);

  const handleSubmit = (values: EditorValues) => {
    form
      .validateFields()
      .then(() => {
        const { originalPrice, discountPrice, firsttimePrice, ...rest } = values;
        const data = {
          ...rest,
          originalPrice: originalPrice ? originalPrice.toString() : "",
          discountPrice: discountPrice ? discountPrice.toString() : "",
          firsttimePrice: firsttimePrice ? firsttimePrice.toString() : "",
          channelItems: channels,
        };
        if (isEdit) {
          updatePlan({ planId: params.id, body: data });
        } else {
          createPlan({ body: data });
        }
      })
      .catch((error) => console.log(error));
  };

  const loading = createState.loading || updateState.loading;

  const isChannelChecked = useCallback(
    (channel: PlanChannel) => {
      return map(channels, "channel").includes(channel);
    },
    [channels]
  );

  const addChannel = useCallback(
    (channel: PlanChannel) => {
      if (!isChannelChecked(channel)) {
        setChannels([...channels, { channel, config: "" }]);
      }
    },
    [channels]
  );

  const removeChannel = useCallback(
    (channel: PlanChannel) => {
      if (isChannelChecked(channel)) {
        setChannels(channels.filter((item) => item.channel !== channel));
      }
    },
    [channels]
  );

  const updateConfig = useCallback(
    (channel: PlanChannel, config: string) => {
      const index = channels.findIndex((item) => item.channel === channel);
      if (index >= 0) {
        setChannels(channels.map((item) => (item.channel === channel ? { channel, config } : item)));
      }
    },
    [channels]
  );

  if (isEdit && !getState.fetched) {
    return <Spin />;
  }

  if (isEdit && getState.error) {
    return <ErrorBoundary error={getState.error} resourceName="套餐" />;
  }

  return (
    <>
      <Header>
        <div className="title">{isEdit ? "编辑套餐" : "创建套餐"}</div>
      </Header>

      <div style={{ marginTop: 12 }} />

      <Body>
        <Form
          name="plan-editor"
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          initialValues={getState.result}
          autoComplete="off"
          onFinish={handleSubmit}
          form={form}
          disabled={loading}
        >
          <Form.Item label="套餐名" name="name" rules={[{ required: true, message: "请填写套餐名" }]}>
            <Input placeholder="请填写套餐名" />
          </Form.Item>

          <Form.Item label="套餐类型" name="type" rules={[{ required: true, message: "请选择套餐类型" }]}>
            <Radio.Group>
              {planTypeUiList.map((item) => (
                <Radio key={item.value} value={item.value}>
                  {item.text}
                </Radio>
              ))}
            </Radio.Group>
          </Form.Item>

          <Form.Item label="时长" name="period" rules={[{ required: true, message: "请选择时长" }]}>
            <Radio.Group>
              {planPeriodUiList.map((item) => (
                <Radio key={item.value} value={item.value}>
                  {item.text}
                </Radio>
              ))}
            </Radio.Group>
          </Form.Item>

          <Form.Item
            label="支付渠道"
            name="channelConfigs"
            required
            rules={[
              () => ({
                validator(_, value) {
                  if (checkChannelsIsValid()) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("请选择支付渠道并补充信息"));
                },
              }),
            ]}
          >
            <Space direction="vertical" size="middle" style={{ width: "100%", paddingTop: "5px" }}>
              {planChannelUiList.map((channel, index) => (
                <Row key={channel.value} align="middle">
                  <Col span={12}>
                    <Checkbox
                      checked={isChannelChecked(channel.value)}
                      onChange={(e) => {
                        e.target.checked ? addChannel(channel.value) : removeChannel(channel.value);
                      }}
                    >
                      {channel.text}
                    </Checkbox>
                  </Col>
                  <Col span={12}>
                    {isChannelChecked(channel.value) && (
                      <Input
                        // status={checkChannelConfigStatus(channel.value)}
                        placeholder={`请填写${channel.configIntro}`}
                        value={channels.find((item) => item.channel === channel.value)?.config}
                        onChange={(e) => updateConfig(channel.value, e.target.value)}
                      />
                    )}
                  </Col>
                </Row>
              ))}
            </Space>
          </Form.Item>

          <Form.Item label="原价" name="originalPrice">
            <InputNumber placeholder="只用于界面展示" min={0} addonAfter="元" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="优惠价" name="discountPrice" rules={[{ required: true, message: "请填写优惠价" }]}>
            <InputNumber placeholder="实际购买价格" min={0} addonAfter="元" style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item label="首购优惠">
            <Flex>
              <Form.Item name="enableFirsttimePrice" valuePropName="checked">
                <Checkbox>启用</Checkbox>
              </Form.Item>
              <Form.Item
                name="firsttimePrice"
                style={{ flexGrow: 1 }}
                rules={[
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (getFieldValue("enableFirsttimePrice") && !value) {
                        return Promise.reject(new Error("请填写首购价"));
                      }
                      return Promise.resolve();
                    },
                  }),
                ]}
              >
                <InputNumber placeholder="请填写首购价" min={0} addonAfter="元" style={{ width: "100%" }} />
              </Form.Item>
            </Flex>
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" loading={loading} onClick={() => handleSubmit(form.getFieldsValue())}>
                提交
              </Button>
              <Button
                type="default"
                danger
                onClick={() => {
                  navigate(backTo, { replace: true });
                }}
                disabled={loading}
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

export default PlanEditorPage;
