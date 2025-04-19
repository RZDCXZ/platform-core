import { CreateDgcGenRecordDto } from '@haivivi/pal-sdk-ts';
import { Button, Form, InputNumber, message, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { CampaignSelect } from 'src/features/campaigns';
import { DgcTagsSelect } from 'src/features/device-gift-card';
import { dgcGenApiErrorMap } from 'src/features/dgc-gen-record';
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

const GenBatchEditorPage = () => {
  const nav = useNavigate();
  const [form] = Form.useForm();

  const onSuccess = () => {
    message.success('创建成功');
    nav('/pal/gtm/dgc-gen-records', { replace: true });
  };

  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, dgcGenApiErrorMap);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };

  const [createState, createDgcGenRecord] = useApi(pal.createDgcGenRecord, { onSuccess, onFailure });

  const handleFinished = (values: CreateDgcGenRecordDto) => {
    createDgcGenRecord({ body: values });
  };

  const loading = createState.loading;

  const initialValue = {};

  return (
    <>
      <Header>
        <div className="title">批量创建设备礼品卡</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          initialValues={initialValue}
          form={form}
          style={{ width: '50%' }}
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
          onFinish={handleFinished}
        >
          <Form.Item label="促销" name="campaignId" rules={[{ required: true, message: '请输入促销' }]}>
            <CampaignSelect />
          </Form.Item>

          <Form.Item label="标签" name="tags" rules={[{ required: false, message: '请输入标签' }]}>
            <DgcTagsSelect placeholder="标签" />
          </Form.Item>

          <Form.Item label="数量" name="quantity" rules={[{ required: true, message: '请输入数量' }]}>
            <InputNumber placeholder="数量" min={1} style={{ width: '100%' }} />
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

export default GenBatchEditorPage;
