import { Spin } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState, type JSX } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { styled } from 'styled-components';

import ForbiddenPage from 'src/containers/exception/forbidden.page';
import { useUser } from 'src/features/pal-user';
import { Entry, getMenuItems } from 'src/lib/react-sitemap';
import { auth, getSession, getSessionKey, removeSessionKey, saveSession } from 'src/services';
import { mainEntries } from 'src/sitemap/entries';

import { getFirstAccessibleLeafMenu, hasPermission } from '../role';

interface SessionProviderProp {
  children: JSX.Element;
}

interface RequireAuthProp {
  children: JSX.Element;
  privileges?: string[];
  roles?: string[];
  redirect?: string;
}

interface RequirePermissionProp {
  children: JSX.Element;
}

const TOKEN_THRESHOLD = 30; // 在 token 过期前多少分钟

const Container = styled.div`
  position: fixed;
  left: 0px;
  top: 0px;
  width: 100%;
  height: 100%;
  z-index: 9999;
  line-height: 80vh;
  text-align: center;
  background: rgba(0, 0, 0, 0.05);
`;

export const useSession = () => getSession();
export const useLoginUser = () => {
  const session = useSession();
  const [userState, getLoginUser] = useUser(session.user.id);
  return [userState, getLoginUser] as const;
};

/**
 * session 上下文提供者
 *
 * - 自动登录
 * - 自动刷新 token
 */
export const SessionProvider = ({ children }: SessionProviderProp) => {
  const sessionKey = getSessionKey();
  const [loading, setLoading] = useState(!!sessionKey);

  useEffect(() => {
    // 存在 sessionKey 自动登录
    if (sessionKey) {
      auth
        .refreshSession({ body: { key: sessionKey } })
        .then((res) => saveSession(res.data))
        .catch((err) => removeSessionKey())
        .finally(() => {
          setLoading(false);
        });
    }

    // 定期刷新 token
    const interval = setInterval(
      () => {
        // 已经有 session，并且 token 还有效
        const session = getSession();
        if (session && dayjs(session.tokenExpireAt) < dayjs().add(TOKEN_THRESHOLD, 'minutes')) {
          auth
            .refreshSession({ body: { key: sessionKey } })
            .then((res) => saveSession(res.data))
            .catch((err) => removeSessionKey());
        }
      },
      2 * 60 * 1000
    );

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Container>
        <Spin />
      </Container>
    );
  }

  return children;
};

export const RequireAuth = ({ children, redirect = '/login' }: RequireAuthProp) => {
  const session = useSession();
  const location = useLocation();

  if (!session) {
    // Redirect them to the /login page, but save the current location they were
    // trying to go to when they were redirected. This allows us to send them
    // along to that page after they login, which is a nicer user experience
    // than dropping them off on the home page.
    return <Navigate to={redirect} state={{ from: location }} replace />;
  }

  return children;
};

export const RequirePermission = ({ children }: RequirePermissionProp) => {
  const session = useSession();
  const location = useLocation();

  if (hasPermission(location.pathname, session.user.roles || [])) {
    return children;
  }

  const filteredEntries = filterEntries(mainEntries, location.pathname);
  const menu = getFirstAccessibleLeafMenu(getMenuItems(filteredEntries, location.pathname), session.user.roles || []);

  if (menu) {
    return <Navigate to={menu.key} state={{ from: location }} replace />;
  }

  return <ForbiddenPage />;
};

export function filterEntries(entires: Entry[], path = '/'): Entry[] {
  const arr = path.split('/').filter(Boolean);
  let filteredEntries = entires;
  for (let i = 0; i < arr.length; i++) {
    const childEntries = [];
    filteredEntries
      .filter((entry) => entry.path === arr[i])
      .forEach((entry) => {
        if (entry.children) {
          childEntries.push(...entry.children);
        }
      });
    filteredEntries = childEntries;
  }
  return filteredEntries;
}
