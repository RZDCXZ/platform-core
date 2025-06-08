import { type TreeData } from "@/components/tree";

import type { Namespace } from "./types";

export function buildTree(namespaces: Namespace[]): TreeData[] {
  const nodeMap = new Map<string, TreeData>();
  const allNs = new Set(namespaces.map((ns) => ns.ns)); // 记录所有 ns
  const tree: TreeData[] = [];

  // 先创建所有节点
  namespaces.forEach((ns) => {
    nodeMap.set(ns.ns, {
      id: ns.id,
      name: ns.name,
      children: [],
      data: { ...ns },
    });
  });

  // 组装树结构
  namespaces.forEach((ns) => {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- nodeMap.get(ns.ns) is guaranteed to be non-null because we set it earlier
    const node = nodeMap.get(ns.ns)!;
    if (ns.parent && allNs.has(ns.parent)) {
      // 如果 parent 存在于 ns 里，说明它不是根
      const parent = nodeMap.get(ns.parent);
      if (parent) {
        parent.children = parent.children || [];
        parent.children.push(node);
      }
    } else {
      // 如果 parent 不在 ns 里，说明它是顶层节点
      tree.push(node);
    }
  });

  // 递归移除空数组
  function cleanEmptyChildren(nodes: TreeData[]) {
    nodes.forEach((node) => {
      if (node.children?.length === 0) {
        node.children = null;
      } else if (node.children) {
        cleanEmptyChildren(node.children);
      }
    });
  }

  cleanEmptyChildren(tree);

  return tree;
}
