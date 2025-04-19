import { Menu, MenuProps } from 'antd';
import { last } from 'lodash';
import React, { useEffect } from 'react';
import { UIMatch, useMatches, useNavigate } from 'react-router-dom';

import { RouteHandle } from 'src/lib/react-sitemap';

export type NavProps = MenuProps & {
  // 是否使用replace模式跳转
  navreplace?: boolean;
};

export const Nav: React.FC<NavProps> = (props) => {
  const navigate = useNavigate();
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const [openKeys, setOpenKeys] = React.useState<string[]>([]);
  const [selectedKeys, setSelectedKeys] = React.useState<string[]>([]);

  const getTitledMatches = (matches: UIMatch<any, RouteHandle>[]) => {
    return matches.filter((match) => match.handle?.entry?.title);
  };

  const onMenuClick = ({ key }) => {
    navigate(key, {
      replace: props.navreplace || false,
    });
  };

  const onOpenChange = (keys: string[]) => {
    setOpenKeys(keys);
  };

  useEffect(() => {
    const titledMatches = getTitledMatches(matches);
    const matchedPaths = titledMatches.map((match) => match.pathname);
    setOpenKeys(matchedPaths);

    // 获取最后一个匹配的路径
    const lastMatchPath = last(matchedPaths);

    if (lastMatchPath) {
      // 如果最后一个匹配是叶子节点，直接使用它
      const lastMatch = titledMatches.find((match) => match.pathname === lastMatchPath);
      if (lastMatch?.handle?.entry?.isLeaf) {
        setSelectedKeys([lastMatchPath]);
        return;
      }

      // 否则查找父级叶子节点
      const parentLeafMatch = titledMatches.find(
        (match) => lastMatchPath.startsWith(match.pathname) && match.handle?.entry?.isLeaf
      );

      setSelectedKeys([parentLeafMatch?.pathname || lastMatchPath, last(matchedPaths)]);
    }
  }, [matches]);

  return (
    <Menu
      onClick={onMenuClick}
      openKeys={openKeys}
      onOpenChange={onOpenChange}
      selectedKeys={selectedKeys}
      {...props}
    />
  );
};
