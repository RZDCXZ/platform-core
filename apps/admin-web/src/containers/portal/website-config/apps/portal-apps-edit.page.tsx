import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Button, Form, Input, message, Popconfirm, Select, Table, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { PermissionControl } from 'src/components/permission-control';
import { MultiSourceUploader } from 'src/components/uploader';
import {
  getPortalAppList,
  PortalApp,
  upsertPortalAppList,
  UpsertPortalAppListDto,
} from 'src/features/portal-website-config';
import { useSession } from 'src/features/session';

interface PortalAppWithKey extends PortalApp {
  key: string;
}

const PortalAppsEditPage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState<PortalAppWithKey[]>([]);
  const { user } = useSession();
  const canDelete = (user.roles || []).some((role) => ['sys:root', 'hvv.pwc:admin'].includes(role));

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalAppList();
      if (data) {
        const formattedData = data.map((item) => ({
          ...item,
          showInList: item.showInList === true,
          key: item.appId,
        }));
        setDataSource(formattedData);
        form.setFieldsValue({ apps: formattedData });
      }
    } catch (error) {
      console.error('获取Portal应用列表失败:', error);
      message.error('获取Portal应用列表失败');
    }
  };

  const handleSubmit = async (values: { apps: PortalApp[] }) => {
    setLoading(true);
    try {
      const submitData: UpsertPortalAppListDto = {
        items: values.apps
          ? values.apps.map((item) => ({
              ...item,
              showInList: item.showInList === true,
            }))
          : [],
      };
      await upsertPortalAppList(submitData);
      message.success('保存成功');
      navigate('/portal/website-config/apps');
    } catch (error) {
      console.error('更新Portal应用列表失败:', error);
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    const newData = {
      key: Date.now().toString(),
      showInList: true,
      icon: '',
      name: '',
      notes: '',
      appId: '',
      runParams: '',
      appPermId: '',
    };
    setDataSource([...dataSource, newData]);
  };

  const handleDelete = (key: string) => {
    // 找出要删除行的索引
    const deleteIndex = dataSource.findIndex((item) => item.key === key);
    if (deleteIndex === -1) return;

    // 获取当前表单所有值
    const currentValues = form.getFieldsValue().apps || [];

    // 创建新的数据源和表单值（移除指定项）
    const newDataSource = [...dataSource];
    newDataSource.splice(deleteIndex, 1);

    const newFormValues = [...currentValues];
    newFormValues.splice(deleteIndex, 1);

    // 更新数据源和表单值
    setDataSource(newDataSource);

    // 通过重置整个表单值来保持索引一致性
    form.setFieldsValue({ apps: newFormValues });
  };

  const columns = [
    {
      title: 'APP 图标',
      dataIndex: 'icon',
      key: 'icon',
      width: 80,
      render: (icon: string, record: any, index: number) => (
        <Form.Item
          name={['apps', index, 'icon']}
          rules={[{ required: true, message: '请上传 APP 图标' }]}
          style={{ marginBottom: 0 }}
        >
          <MultiSourceUploader
            maxFiles={1}
            dir={uploadPaths.portalWebsiteConfig.app.icon}
            fileType="image"
            style={{ width: 30, height: 30 }}
            listType="picture-card"
            onError={(error) => {
              message.warning(error);
            }}
          />
        </Form.Item>
      ),
    },
    {
      title: 'APP 名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any, index: number) => (
        <Form.Item name={['apps', index, 'name']} rules={[{ required: true, message: '请输入 APP 名称' }]}>
          <Input placeholder="请输入 APP 名称" />
        </Form.Item>
      ),
    },
    {
      title: 'APP ID',
      dataIndex: 'appId',
      key: 'appId',
      render: (appId: string, record: any, index: number) => (
        <Form.Item name={['apps', index, 'appId']} rules={[{ required: true, message: '请输入 APP ID' }]}>
          <Input placeholder="请输入 APP ID" />
        </Form.Item>
      ),
    },
    {
      title: '备注',
      dataIndex: 'notes',
      key: 'notes',
      render: (notes: string, record: any, index: number) => (
        <Form.Item name={['apps', index, 'notes']}>
          <Input placeholder="请输入备注" />
        </Form.Item>
      ),
    },
    {
      title: 'APP Run Params',
      dataIndex: 'runParams',
      key: 'runParams',
      render: (runParams: string, record: any, index: number) => (
        <Form.Item name={['apps', index, 'runParams']} rules={[{ required: true, message: '请输入 Run Params' }]}>
          <Input placeholder="请输入 Run Params" />
        </Form.Item>
      ),
    },
    {
      title: 'APP Permission ID',
      dataIndex: 'appPermId',
      key: 'appPermId',
      render: (permissionId: string, record: any, index: number) => (
        <Form.Item name={['apps', index, 'appPermId']} rules={[{ required: true, message: '请输入 Permission ID' }]}>
          <Input placeholder="请输入 Permission ID" />
        </Form.Item>
      ),
    },
    {
      title: '是否上线',
      dataIndex: 'showInList',
      key: 'showInList',
      width: 120,
      render: (showInList: boolean, record: any, index: number) => (
        <Form.Item name={['apps', index, 'showInList']} rules={[{ required: true, message: '请选择是否上线' }]}>
          <Select>
            <Select.Option value={true}>是</Select.Option>
            <Select.Option value={false}>否</Select.Option>
          </Select>
        </Form.Item>
      ),
    },
    ...(canDelete
      ? [
          {
            title: '操作',
            key: 'action',
            width: 80,
            render: (_: any, record: any) => (
              <Form.Item>
                <Popconfirm
                  title="删除应用"
                  description="确认删除该应用?"
                  okText="确定"
                  cancelText="取消"
                  onConfirm={() => handleDelete(record.key)}
                >
                  <Typography.Link type="danger">
                    <DeleteOutlined />
                  </Typography.Link>
                </Popconfirm>
              </Form.Item>
            ),
          },
        ]
      : []),
  ];

  return (
    <div style={{ width: '100%' }}>
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <PermissionControl requiredRoles={['sys:root', 'hvv.pwc:admin']}>
          <Button type="link" icon={<PlusOutlined />} onClick={handleAdd} style={{ padding: 0, marginBottom: 16 }}>
            新增应用
          </Button>
        </PermissionControl>

        <Table
          dataSource={dataSource}
          columns={columns}
          pagination={false}
          bordered
          style={{ width: '100%' }}
          size="small"
        />

        <Form.Item style={{ marginTop: 16, textAlign: 'center' }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            保存
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => navigate('/portal/website-config/apps')}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default PortalAppsEditPage;
