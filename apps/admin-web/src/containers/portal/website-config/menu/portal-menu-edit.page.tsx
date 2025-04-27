import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Form, Input, message, Space } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { PermissionControl } from 'src/components/permission-control';
import { getPortalMenu, PortalMenu, upsertPortalMenu } from 'src/features/portal-website-config';

// 递归渲染子菜单的组件
const MenuItemForm = ({
  field,
  form,
  parentPath = 'items',
  remove,
}: {
  field: any;
  form: any;
  parentPath?: string;
  remove: (index: number) => void;
}) => {
  const currentPath = `${parentPath}.${field.name}`;
  const currentValue = form.getFieldValue(currentPath);
  const hasChildren = currentValue?.children && currentValue.children.length > 0;

  return (
    <div key={field.key} style={{ marginBottom: 8 }}>
      <div style={{ width: '50%' }}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item
              {...field}
              name={[field.name, 'title']}
              rules={[{ required: true, message: '请输入菜单名称' }]}
              style={{ marginBottom: 2, width: '30%' }}
            >
              <Input placeholder="请输入菜单名称" style={{ borderRight: 'none' }} />
            </Form.Item>
            <Form.Item {...field} name={[field.name, 'url']} style={{ marginBottom: 2, width: '70%' }}>
              <Input placeholder="请输入跳转链接" />
            </Form.Item>
          </Space.Compact>
          <PermissionControl requiredRoles={['sys:root', 'hvv.pwc:admin']}>
            <Button
              type="link"
              danger
              icon={<DeleteOutlined />}
              onClick={() => remove(field.name)}
              // style={{ marginTop: 30 }}
            />
          </PermissionControl>
        </div>

        <Form.List name={[field.name, 'children']}>
          {(_, { add: addSub }) =>
            !hasChildren && (
              <PermissionControl requiredRoles={['sys:root', 'hvv.pwc:admin']}>
                <Button
                  type="link"
                  icon={<PlusOutlined />}
                  onClick={() => addSub({ title: '', url: '', children: [] }, 0)}
                  style={{ marginLeft: 16, fontSize: 12 }}
                >
                  新增子菜单
                </Button>
              </PermissionControl>
            )
          }
        </Form.List>
      </div>

      <Form.List name={[field.name, 'children']}>
        {(subFields, { remove: removeChild }) => (
          <div style={{ marginLeft: 32 }}>
            {subFields.map((subField) => (
              <MenuItemForm
                key={subField.key}
                field={subField}
                form={form}
                parentPath={`${currentPath}.children`}
                remove={removeChild}
              />
            ))}
          </div>
        )}
      </Form.List>
    </div>
  );
};

const PortalMenuEditPage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalMenu();
      if (data) {
        form.setFieldsValue(data);
      }
    } catch (error) {
      console.error('获取Portal菜单失败:', error);
      message.error('获取Portal菜单失败');
    }
  };

  const handleSubmit = async (values: PortalMenu) => {
    setLoading(true);
    try {
      await upsertPortalMenu(values);
      message.success('保存成功');
      navigate('/portal/website-config/menu');
    } catch (error) {
      console.error('更新Portal菜单失败:', error);
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.List name="items">
          {(fields, { add, remove }) => (
            <>
              <PermissionControl requiredRoles={['sys:root', 'hvv.pwc:admin']}>
                <Button
                  type="link"
                  icon={<PlusOutlined />}
                  onClick={() => add({ title: '', url: '', children: [] }, 0)}
                  style={{ padding: 0 }}
                >
                  新增一级菜单
                </Button>
              </PermissionControl>

              {fields.map((field) => (
                <MenuItemForm key={field.key} field={field} form={form} remove={remove} />
              ))}
            </>
          )}
        </Form.List>

        <Form.Item style={{ textAlign: 'center', marginTop: 24 }}>
          <Button type="primary" htmlType="submit" loading={loading}>
            保存
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => navigate('/portal/website-config/menu')}>
            取消
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default PortalMenuEditPage;
