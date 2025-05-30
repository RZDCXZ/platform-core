import { CreateFigurineCardGenRecordDto } from '@haivivi/pal-sdk-ts';
import { Button, Form, Input, InputNumber, message, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { figurineCardGenRecordApiErrorMap } from 'src/features/figurine-card-gen-record/crud';
import { useApi } from 'src/lib/react-api';
import { validateMongoId } from 'src/lib/validate';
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
  const navigate = useNavigate();

  const onSuccess = () => {
    message.success('创建成功');
    navigate('/pal/gtm/figurine-card-gen-records', { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, figurineCardGenRecordApiErrorMap);
    console.log('ne.keys', ne.keys);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createFigurineCardGenRecord] = useApi(pal.createFigurineCardGenRecord, { onSuccess, onFailure });

  const handleFinished = (values: CreateFigurineCardGenRecordDto) => {
    createFigurineCardGenRecord({ body: values });
  };

  const [form] = Form.useForm();

  const loading = createState.loading;
  const initialValue = {};

  return (
    <>
      <Header>
        <div className="title">批量新建F卡</div>
      </Header>
      <Body>
        <Form
          disabled={loading}
          form={form}
          style={{ width: 800 }}
          labelCol={{ span: 5 }}
          wrapperCol={{ span: 19 }}
          onFinish={handleFinished}
          initialValues={initialValue}
        >
          {/*<Form.Item*/}
          {/*  label="F卡Code"*/}
          {/*  name="code"*/}
          {/*  rules={[*/}
          {/*    { required: true, message: '请输入F卡Code' },*/}
          {/*    {*/}
          {/*      pattern: /^[3-9A-Y]{12}$/, // 3456789ABCDEFGHJKMNPQRSTUVWXY 12位*/}
          {/*      message: '格式有误，请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',*/}
          {/*    },*/}
          {/*  ]}*/}
          {/*>*/}
          {/*  <Input prefix="FIG-" placeholder="code" style={{ width: '100%' }} />*/}
          {/*</Form.Item>*/}
          <Form.Item label="数量" name="quantity" rules={[{ required: true, message: '请输入数量' }]}>
            <InputNumber placeholder="数量" min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="小塑像 ID"
            name="figurineId"
            rules={[
              { required: true, message: '请输入小塑像 ID' },
              { validator: validateMongoId, message: '请输入有效的小塑像 ID' },
            ]}
          >
            <Input placeholder="请输入小塑像 ID" />
          </Form.Item>
          <Form.Item label="备注" name="description">
            <Input placeholder="请输入备注" />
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
                  navigate('/pal/gtm/figurine-card-gen-records', { replace: true });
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
