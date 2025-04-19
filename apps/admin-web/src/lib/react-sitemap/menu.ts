import { MenuProps } from 'antd';
import { isEmpty } from 'lodash';

import { Entry } from './entry';

// 有 title 会渲染在菜单上
// leaf 节点一定需要 path，并且上下游的 [path] 穿起来作为菜单的 key
export function getMenuItems(entires: Entry[], base = ''): MenuProps['items'] {
  const menu = entires
    .filter((entry) => {
      if (entry.index) return false;
      // 没有 title 不显示
      if (!entry.title) return false;
      // 叶子节点，但是没有 path，不显示
      const isLeaf = entry.isLeaf || !entry.children;
      if (isLeaf && !entry.path) return false;
      return true;
    })
    .map((entry) => {
      const { path, title, icon, isLeaf } = entry;
      const nextBase = `${base}${path ? `${path}/` : ''}`;

      const children = !isEmpty(entry.children) && !isLeaf ? getMenuItems(entry.children, nextBase) : undefined;

      return {
        key: `${base}${path}`,
        label: title,
        icon,
        children: isEmpty(children) ? undefined : children,
      };
    });
  return menu;
}
