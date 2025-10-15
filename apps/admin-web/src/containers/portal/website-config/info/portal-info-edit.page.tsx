import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { MultiSourceUploader } from 'src/components/uploader';
import { getPortalBaseInfo, upsertPortalBaseInfo, UpsertPortalBaseInfoDto } from 'src/features/portal-website-config';

const PortalInfoEditPage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [initialValues, setInitialValues] = useState<UpsertPortalBaseInfoDto | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalBaseInfo();
      if (data) {
        setInitialValues(data);
        form.setFieldsValue(data);
      }
    } catch (error) {
      console.error('获取Portal基本信息失败:', error);
      message.error('获取Portal基本信息失败');
    }
  };

  const handleSubmit = async (values: UpsertPortalBaseInfoDto) => {
    setLoading(true);
    try {
      const { logo, ...rest } = values;
      await upsertPortalBaseInfo({ ...rest, logo: logo || '' });
      message.success('保存成功');
      navigate('/portal/website-config/base-info');
    } catch (error) {
      console.error('更新Portal基本信息失败:', error);
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  if (!initialValues) return <Spin></Spin>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <Form
        form={form}
        initialValues={initialValues}
        style={{
          width: 600,
          display: 'flex',
          flexDirection: 'column',
        }}
        layout="horizontal"
        onFinish={handleSubmit}
        labelCol={{ span: 8 }}
      >
        <Form.Item label="logo" name="logo" help="推荐尺寸120*40">
          <MultiSourceUploader dir={uploadPaths.portalWebsiteConfig.basicInfo.logo} maxFiles={1} />
        </Form.Item>

        <Form.Item label="联系电话：" name="contactNum" rules={[{ required: true, message: '请输入联系电话' }]}>
          <Input placeholder="请输入联系电话" />
        </Form.Item>

        <Form.Item
          label="欢迎语："
          name="welcomeMessage"
          rules={[
            { required: true, message: '请输入欢迎语' },
            { max: 15, message: '请勿超过15字' },
          ]}
        >
          <Input placeholder="请输入欢迎语" />
        </Form.Item>

        <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            保存
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => navigate('/portal/website-config/base-info')}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default PortalInfoEditPage;
