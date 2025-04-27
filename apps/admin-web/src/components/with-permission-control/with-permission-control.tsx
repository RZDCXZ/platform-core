import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { hasPermission } from 'src/features/role';
import { useSession } from 'src/features/session';

const withPermissionControl = <P extends object>(WrappedComponent: React.FC<P>): React.FC<P> => {
  return (props: any) => {
    const { user } = useSession(); // 获取用户角色
    const location = useLocation(); // 获取当前页面路径

    const itemHasAccess = hasPermission(location.pathname, user.roles); // 检查当前路径的权限

    // 检查权限
    if (!itemHasAccess) {
      return <Navigate to="/403" />; // 无权限则重定向到403页面
    }

    // 渲染包裹的组件
    return <WrappedComponent {...props} />;
  };
};

export default withPermissionControl;
