import { Alert, Button, Col, Form, Input, InputNumber, message, Row, Space } from 'antd';
import { padStart } from 'lodash';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { DeviceMfrSelect } from 'src/features/device-mfr';
import { DeviceSellerSelect } from 'src/features/device-seller';
import { DeviceSeriesSelect } from 'src/features/device-series';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { pms } from 'src/services';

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
    message.error(err.message);
  };
  const onSuccess = () => {
    message.success('创建成功');
    navigate('/product-mgt/devices/gen-record', { replace: true });
  };
  const [{ error }, createDeviceGenRecord] = useApi(pms.createDeviceGenRecord, { onSuccess, onFailure });

  const handleSubmit = async (values) => {
    try {
      await form.validateFields();
      dispatch.openLoading();
      const { year, week, ...rest } = values;
      const mfrWeek = `${year}${padStart(String(week), 2, '0')}`;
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
        {error && <Alert message={error.message} type="error" />}
        <Form
          disabled={loading}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleSubmit}
          form={form}
        >
          <Form.Item label="制造商" name="mfrId" rules={[{ required: true, message: '请选择制造商' }]}>
            <DeviceMfrSelect placeholder="请选择制造商" />
          </Form.Item>
          <Form.Item label="销售渠道" name="sellerId" rules={[{ required: true, message: '请选择销售渠道' }]}>
            <DeviceSellerSelect placeholder="请选择销售渠道" />
          </Form.Item>
          <Row style={{ marginLeft: '4px' }}>
            <Col span={13}>
              <Form.Item
                name="year"
                label="生产时间"
                labelCol={{ span: 9 }}
                rules={[
                  { required: true, message: '请填写生产年份' },
                  {
                    type: 'integer',
                    min: minYear,
                    max: maxYear,
                    message: `生产年份必须介于${minYear}到${maxYear}之间`,
                  },
                ]}
              >
                <InputNumber placeholder="请填写生产年份, 如2028" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            &nbsp;&nbsp;<span style={{ marginTop: '4px' }}>年</span>&nbsp;&nbsp;
            <Col span={8}>
              <Form.Item
                name="week"
                wrapperCol={{ span: 24 }}
                rules={[
                  { required: true, message: '请填写生产周数' },
                  { type: 'integer', min: 1, max: 52, message: '生产周数必须介于1到52之间' },
                ]}
              >
                <InputNumber placeholder="请填写生产周数" style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            &nbsp;&nbsp;<span style={{ marginTop: '4px' }}>周</span>
          </Row>
          <Form.Item label="系列" name="seriesId" rules={[{ required: true, message: '请选择系列' }]}>
            <DeviceSeriesSelect placeholder="请选择系列" />
          </Form.Item>
          <Form.Item label="产品SKU" name="sku" rules={[{ required: true, message: '请选择产品SKU' }]}>
            <Input placeholder="请填写产品SKU" />
          </Form.Item>
          <Form.Item
            label="生成数量"
            name="quantity"
            rules={[{ required: true, message: '请填写数量' }, { type: 'integer' }]}
          >
            <InputNumber type="number" placeholder="请填写数量, 如: 1000" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="保修天数" name="guaranteeDays" rules={[{ type: 'integer' }]}>
            <InputNumber type="number" placeholder="请填写天数, 如: 365" style={{ width: '100%' }} />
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
                  navigate('/product-mgt/devices/gen-record', { replace: true });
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
