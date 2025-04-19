import { EditOutlined, LogoutOutlined, ProfileOutlined, UserOutlined } from '@ant-design/icons';
import { Avatar, Breadcrumb, Dropdown, Image, Layout, Space, Spin } from 'antd';
import React from 'react';
import { Link, NavLink, Outlet, UIMatch, useMatches, useNavigate } from 'react-router-dom';
import styled from 'styled-components';

import LogoImage from 'src/assets/logo.png';
import { TITLE } from 'src/config';
import { useMeInfo } from 'src/features/me';
import { filterMenuByRoles } from 'src/features/role';
import { useSession } from 'src/features/session';
import { RouteHandle } from 'src/lib/react-sitemap';
import { logout } from 'src/services';

import { Nav } from '../components/nav';

type MainLayoutProps = {
  menuItems: any[];
};

function itemRender(item, params, items, paths) {
  const last = items.indexOf(item) === items.length - 1;

  if (last) {
    return <span>{item.title}</span>;
  }

  if (!item.path) {
    return <span>{item.title}</span>;
  }

  return <Link to={paths.join('/')}>{item.title}</Link>;
}

export const RefreshMeInfo = React.createContext(undefined);

const MainLayout: React.FC<MainLayoutProps> = ({ menuItems }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const navigate = useNavigate();
  const { user } = useSession();
  const [{ result: meInfo, loading: meInfoLoading, request: meInfoRequest }, getMeInfo] = useMeInfo();

  const crumbs = matches
    // 过滤没有 title 的入口
    .filter((match) => Boolean(match.handle?.entry?.title || match.handle?.entry?.crumbRender))
    .filter((match) => !Boolean(match.handle?.entry?.no_breadcrumb))
    // now map them into an array of elements, passing the loader
    // data to each one
    .map((match) => {
      if (match.handle?.entry?.crumbRender) {
        return match.handle?.entry?.crumbRender(match.params);
      }

      return [
        {
          title: match.handle.entry.title,
          path: match.handle.entry.path,
        },
      ];
    })
    .flat();

  const CustomLayoutTitle = matches
    .map((match) => {
      if (match.handle?.entry?.customLayoutTitle) {
        return match.handle.entry.customLayoutTitle;
      }
      return null;
    })
    .filter((item) => Boolean(item))
    .pop();

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  const goToModifyPassword = () => {
    navigate('/personal/change-password');
  };

  const userMenuItems = [
    {
      key: 'me',
      icon: <ProfileOutlined />,
      label: <NavLink to="/personal/profile">个人资料</NavLink>,
    },
    {
      key: 'modify-password',
      icon: <EditOutlined />,
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a target="_blank" rel="noopener noreferrer" onClick={goToModifyPassword} onKeyDown={goToModifyPassword}>
          修改密码
        </a>
      ),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: (
        // eslint-disable-next-line jsx-a11y/anchor-is-valid
        <a target="_blank" rel="noopener noreferrer" onClick={onLogout} onKeyDown={onLogout}>
          退出登录
        </a>
      ),
    },
  ];

  const refreshMeInfo = () => {
    getMeInfo(meInfoRequest);
  };

  return (
    <Container hasSider>
      <Sider trigger={null} width={230}>
        <Logo>
          <Image preview={false} className="title" src={LogoImage} alt={TITLE} />
        </Logo>
        <Nav mode="inline" theme="dark" items={filterMenuByRoles(menuItems, user.roles || [])} />
      </Sider>
      <Layout style={{ marginLeft: 230 }}>
        <Header>
          {CustomLayoutTitle ? <CustomLayoutTitle /> : <Breadcrumb items={crumbs} itemRender={itemRender} />}
          <div className="main-header-right">
            <Spin spinning={meInfoLoading}>
              {meInfo && (
                <Space>
                  <Avatar size={24} icon={meInfo.avatar ? <Avatar src={meInfo.avatar} /> : <UserOutlined />} />
                  <Dropdown menu={{ items: userMenuItems }}>
                    <DisplayName>{meInfo.nickname || meInfo.username}</DisplayName>
                  </Dropdown>
                </Space>
              )}
            </Spin>
          </div>
        </Header>

        <RefreshMeInfo.Provider value={[refreshMeInfo]}>
          <Content>
            <Outlet />
          </Content>
        </RefreshMeInfo.Provider>
      </Layout>
    </Container>
  );
};

export default MainLayout;

const Logo = styled.div`
  height: 64px;
  line-height: 64px;
  padding: 0 24px;
  align-items: center;
  overflow: hidden;
  color: white;
  background: #192c4d;
  display: flex;
  justify-content: center;
  .title {
    width: 80px;
  }
`;

const Container = styled(Layout)`
  min-height: 100vh;
  .demo-logo-vertical {
    height: 32px;
    margin: 16px;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 6px;
  }
`;

const Sider = styled(Layout.Sider)`
  overflow: auto;
  height: 100vh;
  position: fixed !important;
  left: 0px;
  top: 0px;
  bottom: 0px;
  z-index: 101;
`;

const Header = styled(Layout.Header)`
  position: sticky;
  top: 0;
  z-index: 100;

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px 0 24px;
  background: ${(props) => props.theme.colorBgContainer};
  box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.15);

  .main-header-right {
    flex: 1;
    text-align: right;
  }
`;

const Content = styled(Layout.Content)`
  margin: 24px 24px 0;
  overflow: initial;
`;

const DisplayName = styled.span`
  &:hover {
    cursor: pointer;
  }
`;
