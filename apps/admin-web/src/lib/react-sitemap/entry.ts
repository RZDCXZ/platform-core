import { ItemType } from "antd/es/breadcrumb/Breadcrumb";
import React from "react";
import { IndexRouteObject, NonIndexRouteObject } from "react-router-dom";

interface NonIndexEntry extends NonIndexRouteObject {
  title?: string;
  isLeaf?: boolean; // menu 叶子节点，不再向下渲染
  icon?: React.ReactNode;
  children?: Entry[];
  no_breadcrumb?: boolean; // 不显示面包屑
  customLayoutTitle?: React.FC; // 自定义父级layout区域组件
  crumbRender?: (params?: any) => ItemType[];
}

interface IndexEntry extends IndexRouteObject {
  title?: undefined;
  icon?: undefined;
  isLeaf?: undefined;
  no_breadcrumb?: boolean; // 不显示面包屑
  customLayoutTitle?: React.FC; // 自定义父级layout区域组件
  crumbRender?: (params?: any) => ItemType[];
}

export type Entry = NonIndexEntry | IndexEntry;

export type RouteHandle = {
  entry: Entry;
};
