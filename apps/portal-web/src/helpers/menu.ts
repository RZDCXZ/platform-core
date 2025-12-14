// @ts-expect-error express 引用 0.1.7 版本
import pathToRegexp from "path-to-regexp";

import type { IMenuItem } from "@/types/layout/admin";

const findItem = (menuItems: IMenuItem[], url: string): IMenuItem | null => {
  let closestMatch: IMenuItem | null = null;

  for (const item of menuItems) {
    if (item.url) {
      // 忽略菜单项 url 上的 query，仅使用 pathname 做匹配，
      // 以兼容类似 `/mpm/message?key=xxx` 这类带参数的情况。
      const itemPath = item.url.split("?")[0] || item.url;

      if (url.startsWith(itemPath)) {
        closestMatch = item; // 记录最接近的匹配项
      }
      if (itemPath === url) {
        return item; // 完全匹配，直接返回
      }
    }
    if (item.matchRegex) {
      // 使用 path-to-regexp 将路径模板转为正则表达式

      const pathRegex = pathToRegexp(item.matchRegex);

      if (pathRegex.test(url)) {
        return item;
      }
    }
    if (item.children) {
      const found = findItem(item.children, url);
      if (found) return found;
    }
  }
  return closestMatch;
};

const getActivatedItemParentKeys = (
  menuItems: IMenuItem[],
  url: string,
): string[] => {
  const menuItem = findItem(menuItems, url);

  if (!menuItem) return [];

  // 只返回实际匹配项的 key，不包括父级
  return [menuItem.key];
};

export const menuHelper = {
  getActivatedItemParentKeys,
};
