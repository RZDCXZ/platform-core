import { Tabs } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const PortalWebsiteConfigLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const items = [
    {
      key: 'base-info',
      label: '基本信息',
    },
    {
      key: 'menu',
      label: '菜单',
    },
    {
      key: 'ad',
      label: '广告图片',
    },
    {
      key: 'apps',
      label: 'APP列表',
    },
  ];

  const handleTabChange = (key: string) => {
    navigate(`/portal/website-config/${key}`);
  };

  const getActiveKey = () => {
    const pathSegments = location.pathname.split('/');
    const matchedKey = items.find((item) => pathSegments.includes(item.key))?.key;
    return matchedKey || 'base-info';
  };

  return (
    <div>
      <Tabs
        activeKey={getActiveKey()}
        items={items}
        onChange={handleTabChange}
        tabBarStyle={{ background: '#fff', padding: '12px 24px 0px 24px', borderRadius: '10px' }}
      />
      <div style={{ borderRadius: 8, padding: '24px', background: '#fff' }}>
        <Outlet />
      </div>
    </div>
  );
};

export default PortalWebsiteConfigLayout;
