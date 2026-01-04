import { matchPath } from "react-router-dom";

/**
 * 角色路由权限关系
 */
export const routePermissions: Record<string, string[]> = {
  "/pal": ["sys:root", "sys:pal-admin"],
  "/product-mgt": ["sys:root", "sys:pms-admin"],
  "/work/customer-complaint": [
    "biz:bubblepal-csr",
    "biz:work-stock-admin",
    "biz:work-stock-viewer",
    "biz:work-stock-editor",
  ],
  "/work/sn": ["biz:bubblepal-csr", "biz:work-stock-admin", "biz:work-stock-viewer", "biz:work-stock-editor"],
  "/work/sn/:sn": ["biz:bubblepal-csr", "biz:work-stock-admin", "biz:work-stock-viewer", "biz:work-stock-editor"],
  "/work/sn/:sn/pms": ["biz:bubblepal-csr", "biz:work-stock-admin", "biz:work-stock-viewer", "biz:work-stock-editor"],
  "/work/sn/:sn/aiot": ["biz:bubblepal-csr", "biz:work-stock-admin"],
  "/work/sn/:sn/pal": ["biz:bubblepal-csr", "biz:work-stock-admin"],
  "/work/discount-order-ticket": ["sys:root"],
  "/work/daily-dashboard": ["biz:work-report-admin", "biz:work-report-viewer"],
  "/work/dashboard-legacy": ["biz:work-report-admin", "biz:work-report-viewer"],
  "/work/stock": ["biz:work-stock-admin", "biz:work-stock-viewer", "biz:work-stock-editor"],
  "/work/content": ["biz:pal-editor"],
  "/work/content/ip-characters": ["biz:pal-editor"],
  "/work/content/voices": ["biz:pal-editor"],
  "/work/resources": ["biz:resource-editor"],
  "/aiot": ["sys:root"],
  "/organization": ["sys:root"],
  "/official-op": ["biz:www-editor"],
  "/debug": [], // 开放路由，不需要权限
  "/personal/profile": [],
  "/personal/change-password": [],
  "/portal": ["sys:root", "biz:portal:editor", "biz:portal:viewer"],
  "/portal/website-config/base-info/edit": ["sys:root", "biz:portal:editor"],
  "/portal/website-config/menu/edit": ["sys:root", "biz:portal:editor"],
  "/portal/website-config/ad/edit": ["sys:root", "biz:portal:editor"],
  "/portal/website-config/apps/edit": ["sys:root", "biz:portal:editor"],
  "/portal/partners/edit/:id": ["sys:root", "biz:portal:editor"],
  "/portal/partners/create": ["sys:root", "biz:portal:editor"],
  "/portal/resource-mgt/resources/edit/:id": ["sys:root", "biz:portal:editor"],
  "/portal/resource-mgt/resources/create": ["sys:root", "biz:portal:editor"],
  "/portal/resource-mgt/labels/edit/:id": ["sys:root", "biz:portal:editor"],
  "/portal/resource-mgt/labels/create": ["sys:root", "biz:portal:editor"],
  "/push": ["sys:root", "sys:pal-admin"],
};

const normalizeRoute = (route: string): string => {
  return (
    Object.keys(routePermissions).find((key) => {
      return matchPath(key, route) !== null;
    }) || route
  );
};

// 检查用户是否有访问权限
export const hasPermission = (route: string, userRoles: string[]): boolean => {
  let currentPath = normalizeRoute(route);

  while (currentPath) {
    const permissions = routePermissions[currentPath];

    if (permissions && permissions.length === 0) {
      return true; // 开放路由，所有用户都有权限
    }

    if (permissions && permissions.length) {
      // 已经定义了权限集则直接判断
      return permissions.some((permission) => userRoles.includes(permission));
    }

    // 向上查找父级路径
    const lastSlashIndex = currentPath.lastIndexOf("/");
    currentPath = lastSlashIndex === 0 ? "" : currentPath.slice(0, lastSlashIndex);
  }

  return false; // 没有找到匹配的权限
};

// 过滤菜单
export const filterMenuByRoles = (menu: any[], userRoles: string[], parentHasPermission: boolean = false) => {
  return menu.reduce((filtered, item) => {
    const currentItem = { ...item };
    const itemHasAccess = hasPermission(currentItem.key, userRoles);

    // 处理子菜单
    if (currentItem.children) {
      const filteredChildren = filterMenuByRoles(currentItem.children, userRoles, itemHasAccess);

      // 如果子菜单中至少有一个有权限，或当前菜单项本身有权限，父级菜单有权限
      if (filteredChildren.length > 0 || itemHasAccess) {
        currentItem.children = filteredChildren; // 更新子菜单
        filtered.push(currentItem); // 添加父级菜单
      } else if (parentHasPermission) {
        // 如果没有子菜单且没有权限，但父级有权限，继承父级权限
        currentItem.children = filteredChildren; // 保留空子菜单
        filtered.push(currentItem);
      }
    } else if (itemHasAccess) {
      // 如果没有子菜单但有权限，直接添加
      filtered.push(currentItem);
    } else if (parentHasPermission) {
      // 如果没有子菜单且没有权限，但父级有权限，继承父级权限
      filtered.push(currentItem);
    }

    return filtered;
  }, []);
};

// 获取第一个有权限的叶子菜单
export const getFirstAccessibleLeafMenu = (menu: any[], userRoles: string[]): any | null => {
  for (const item of menu) {
    const currentItem = { ...item };
    const itemHasAccess = hasPermission(currentItem.key, userRoles);

    // 如果有子菜单，递归查找子菜单中的第一个叶子菜单
    if (currentItem.children && currentItem.children.length > 0) {
      const childMenu = getFirstAccessibleLeafMenu(currentItem.children, userRoles);
      if (childMenu) {
        return childMenu; // 如果找到符合条件的子菜单，返回它
      }
    } else if (itemHasAccess) {
      // 如果是叶子菜单（没有 children）并且有权限，返回当前菜单项
      return currentItem;
    }
  }

  return null; // 如果没有找到符合条件的菜单，返回 null
};
