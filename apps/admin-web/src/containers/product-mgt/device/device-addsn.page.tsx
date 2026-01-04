import { Button, Col, Form, Input, InputNumber, message, Row, Space } from "antd";
import { padStart } from "lodash";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";

import { apiErrorMap } from "src/features/device-gen-record";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { validateMongoId } from "src/lib/validate";
import { passPmsApiErrors, pms } from "src/services";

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

type State = {
  loading: boolean;
};

const initState: State = {
  loading: false,
};

const reducers = {
  openLoading(state: State) {
    state.loading = true;
  },
  closeLoading(state: State) {
    state.loading = false;
  },
};

const minYear = new Date().getFullYear();
const maxYear = minYear + 15;

const DeviceAddSnPage = () => {
  const [{ loading }, dispatch] = useSlice(reducers, initState);
  const navigate = useNavigate();
  const onFailure = (err: any) => {
    const ne = passPmsApiErrors(err, apiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const onSuccess = () => {
    message.success("创建成功");
    navigate("/product-mgt/devices/gen-record", { replace: true });
  };
  const [{ error }, createDeviceGenRecord] = useApi(pms.createDeviceGenRecord, { onSuccess, onFailure });

  const handleSubmit = async (values) => {
    try {
      await form.validateFields();
      dispatch.openLoading();
      const { year, week, ...rest } = values;
      const mfrWeek = `${year}${padStart(String(week), 2, "0")}`;
      await createDeviceGenRecord({
        body: {
          ...rest,
          mfrWeek,
        },
      });
      dispatch.closeLoading();
    } catch (error) {
      console.log(error);
    }
  };

  const [form] = Form.useForm();

  return (
    <>
      <Header>
        <div className="title">新建</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleSubmit}
          form={form}
        >
          <Form.Item
            label="制造商Id"
            name="mfrId"
            rules={[
              { required: true, message: "请输入制造商 Id" },
              { validator: validateMongoId, message: "请输入有效制造商 Id" },
            ]}
          >
            <Input placeholder="请输入制造商 Id" />
          </Form.Item>
          <Form.Item
            label="销售渠道 Id"
            name="sellerId"
            rules={[
              { required: true, message: "请输入销售渠道 Id" },
              { validator: validateMongoId, message: "请输入有效销售渠道 Id" },
            ]}
          >
            <Input placeholder="请输入销售渠道 Id" />
          </Form.Item>
          <Form.Item
            label="系列 Id"
            name="seriesId"
            rules={[
              { required: true, message: "请输入系列 Id" },
              { validator: validateMongoId, message: "请输入有效系列 Id" },
            ]}
          >
            <Input placeholder="请输入系列 Id" />
          </Form.Item>
          <Form.Item label="SKU" name="sku" rules={[{ required: true, message: "请输入 SKU" }]}>
            <Input placeholder="请填写 SKU" />
          </Form.Item>
          <Row style={{ marginLeft: "4px" }}>
            <Col span={13}>
              <Form.Item
                name="year"
                label="生产时间"
                labelCol={{ span: 9 }}
                rules={[
                  { required: true, message: "请填写生产年份" },
                  {
                    type: "integer",
                    min: minYear,
                    max: maxYear,
                    message: `生产年份必须介于${minYear}到${maxYear}之间`,
                  },
                ]}
              >
                <InputNumber placeholder="请填写生产年份, 如2028" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            &nbsp;&nbsp;<span style={{ marginTop: "4px" }}>年</span>&nbsp;&nbsp;
            <Col span={8}>
              <Form.Item
                name="week"
                wrapperCol={{ span: 24 }}
                rules={[
                  { required: true, message: "请填写生产周数" },
                  { type: "integer", min: 1, max: 52, message: "生产周数必须介于1到52之间" },
                ]}
              >
                <InputNumber placeholder="请填写生产周数" style={{ width: "100%" }} />
              </Form.Item>
            </Col>
            &nbsp;&nbsp;<span style={{ marginTop: "4px" }}>周</span>
          </Row>
          <Form.Item
            label="生成数量"
            name="quantity"
            rules={[{ required: true, message: "请填写数量" }, { type: "integer" }]}
          >
            <InputNumber type="number" placeholder="请填写数量, 如: 1000" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item label="保修天数" name="guaranteeDays" rules={[{ type: "integer" }]}>
            <InputNumber type="number" placeholder="请填写天数, 如: 365" style={{ width: "100%" }} />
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
                  navigate("/product-mgt/devices/gen-record", { replace: true });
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

export default DeviceAddSnPage;
