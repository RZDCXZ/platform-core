// @ts-expect-error express 引用 0.1.7 版本
import pathToRegexp from "path-to-regexp";

import type { IMenuItem } from "@/types/layout/admin";

const findItem = (menuItems: IMenuItem[], url: string): IMenuItem | null => {
  let closestMatch: IMenuItem | null = null;

  for (const item of menuItems) {
    if (item.url && url.startsWith(item.url)) {
      closestMatch = item; // 记录最接近的匹配项
    }
    if (item.url === url) {
      return item; // 完全匹配，直接返回
    }
    if (item.matchRegex) {
      // 使用 path-to-regexp 将路径模板转为正则表达式
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment -- path-to-regexp 版本问题，暂时忽略
      const pathRegex = pathToRegexp(item.matchRegex);
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- path-to-regexp 版本问题，暂时忽略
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
  const list = [];

  for (const item of menuItems) {
    if (item.key === menuItem.key) {
      list.push(item.key);
    }
    if (item.children) {
      for (const iItem of item.children) {
        if (iItem.key === menuItem.key) {
          list.push(item.key);
          list.push(iItem.key);
        }

        if (iItem.children) {
          for (const i2Item of iItem.children) {
            if (i2Item.key === menuItem.key) {
              list.push(item.key);
              list.push(iItem.key);
              list.push(i2Item.key);
            }
          }
        }
      }
    }
  }
  return list;
};

export const menuHelper = {
  getActivatedItemParentKeys,
};
