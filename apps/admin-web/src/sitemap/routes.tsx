import { RouteObject } from 'react-router-dom';

import ForbiddenPage from 'src/containers/exception/forbidden.page';
import LoginPage from 'src/containers/session/login.page';
import { RequireAuth, RequirePermission } from 'src/features/session';
import MainLayout from 'src/layouts/main';
import { getMenuItems, getRoutes } from 'src/lib/react-sitemap';

import { mainEntries } from './entries';

export const routes: RouteObject[] = [
  { path: 'login', element: <LoginPage /> },
  { path: 'logout', element: 'logout', loader: async () => {} },
  { path: '403', element: <ForbiddenPage /> },
  {
    path: '',
    element: (
      <RequireAuth>
        <RequirePermission>
          <MainLayout menuItems={getMenuItems(mainEntries, '/')} />
        </RequirePermission>
      </RequireAuth>
    ),
    children: getRoutes(mainEntries),
  },
];
