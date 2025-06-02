import { CreateFigurineCardDto } from '@haivivi/pal-sdk-ts';
import { Button, Form, Input, message, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import { figurineCardApiErrorMap } from 'src/features/figurine-card';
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

const FigurineCardEditorPage = () => {
  const navigate = useNavigate();

  const onSuccess = () => {
    message.success('创建成功');
    navigate('/pal/gtm/figurine-cards', { replace: true });
  };
  const onFailure = (err: ApiError) => {
    const ne = passPalApiErrors(err, figurineCardApiErrorMap);
    console.log('ne.keys', ne.keys);
    if (ne.keys) {
      ne.keys.forEach((key) => form.setFields([{ name: key, errors: [ne.message[key]] }]));
    } else {
      message.error(ne.message as string);
    }
  };
  const [createState, createFigurineCard] = useApi(pal.createFigurineCard, { onSuccess, onFailure });

  const handleFinished = (values: CreateFigurineCardDto) => {
    const { code } = values;
    createFigurineCard({
      body: { ...values, code: `FIG${code}` },
    });
  };

  const [form] = Form.useForm();

  const loading = createState.loading;
  const initialValue = {};

  return (
    <>
      <Header>
        <div className="title">{'单条新建F卡'}</div>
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
          <Form.Item
            label="F卡Code"
            name="code"
            rules={[
              { required: true, message: '请输入F卡Code' },
              {
                pattern: /^[3-9A-Y]{12}$/, // 3456789ABCDEFGHJKMNPQRSTUVWXY 12位
                message: '格式有误，请输入"3456789ABCDEFGHJKMNPQRSTUVWXY"范围内的12位组合',
              },
            ]}
          >
            <Input prefix="FIG-" placeholder="code" style={{ width: '100%' }} />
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
                  navigate('/pal/gtm/device-gift-cards', { replace: true });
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

export default FigurineCardEditorPage;
