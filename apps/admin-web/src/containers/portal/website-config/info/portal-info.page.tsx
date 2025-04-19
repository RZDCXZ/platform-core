import { EditOutlined } from '@ant-design/icons';
import { Button, Descriptions, Image, message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import defaultPortalLogo from 'src/assets/portal-logo.svg';
import { PermissionControl } from 'src/components/permission-control';
import { getPortalBaseInfo, PortalBaseInfo } from 'src/features/portal-website-config';
import { routePermissions } from 'src/features/role';

const PortalInfoPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [baseInfo, setBaseInfo] = useState<PortalBaseInfo>();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await getPortalBaseInfo();
      if (data) {
        setBaseInfo(data);
      }
    } catch (error) {
      console.error('获取Portal基本信息失败:', error);
      message.error('获取Portal基本信息失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Spin />;
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          paddingBottom: 4,
          marginBottom: 16,
          borderBottom: '1px solid #f0f0f0',
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 600 }}>基本信息</div>
        <PermissionControl requiredRoles={routePermissions['/portal/website-config/base-info/edit']}>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => navigate('/portal/website-config/base-info/edit')}
          />
        </PermissionControl>
      </div>
      <Descriptions column={1}>
        <Descriptions.Item label="logo">
          <Image alt="logo" src={baseInfo?.logo || defaultPortalLogo} width={120} preview={false} />
        </Descriptions.Item>
        <Descriptions.Item label="联系电话">{baseInfo?.contactNum || '-'}</Descriptions.Item>
        <Descriptions.Item label="欢迎语">{baseInfo?.welcomeMessage || '-'}</Descriptions.Item>
      </Descriptions>
    </div>
  );
};

export default PortalInfoPage;
