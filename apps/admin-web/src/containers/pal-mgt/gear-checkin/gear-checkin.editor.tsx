import { CreateGearCheckInRecordDto } from '@haivivi/pal-sdk-ts';
import { Button, DatePicker, Form, Input, message, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { styled } from 'styled-components';

import { gearCheckInApiErrorMap, GearCheckInRecordTypeSelect } from 'src/features/gear-checkin';
import { useApi } from 'src/lib/react-api';
import { validateMongoId } from 'src/lib/validate';
import { ApiError, pal, passPalApiErrors } from 'src/services';

const GearCheckInEditor: React.FC = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const onSuccess = () => {
    message.success('创建成功');
    navigate('/pal/membership/gear-checkin', { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, gearCheckInApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createGearCheckInRecord] = useApi(pal.createGearCheckInRecord, { onSuccess, onFailure });
  const handleFinished = (values: CreateGearCheckInRecordDto) => {
    createGearCheckInRecord({
      body: { ...values },
    });
  };
  const loading = createState.loading;

  return (
    <>
      <Header>
        <div className="title">{'新建'}</div>
      </Header>
      <Body>
        <Form
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          autoComplete="off"
          onFinish={handleFinished}
        >
          <Form.Item
            label="设备ID"
            name="gearId"
            rules={[{ required: true, validator: validateMongoId, message: '请输入有效的设备ID' }]}
          >
            <Input placeholder="请输入" />
          </Form.Item>

          <Form.Item label="类型" name="type" rules={[{ required: true, message: '请选择类型' }]}>
            <GearCheckInRecordTypeSelect placeholder="请选择" allowClear />
          </Form.Item>

          <Form.Item label="打卡时间" name="checkInAt" rules={[{ required: true, message: '请选择打卡时间' }]}>
            <DatePicker showTime={false} placeholder="请选择" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item wrapperCol={{ offset: 5 }}>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                提交
              </Button>

              <Button
                disabled={loading}
                type="default"
                onClick={() => {
                  navigate('/pal/membership/gear-checkin', { replace: true });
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

export default GearCheckInEditor;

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
