import { Children, Fragment, cloneElement, isValidElement } from "react";

import { cn } from "../helpers";

import type { ReactElement, ReactNode } from "react";

export const toTitleCase = (str: string) =>
  str
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

// Returns true if an element is a react fragment
export const isReactFragment = (node: ReactNode | typeof Fragment) => {
  if (!node) return false;

  if ((node as ReactElement).type) {
    return (node as ReactElement).type === Fragment;
  }

  return node === Fragment;
};

// If an invalid element or fragment is passed in as the node, wrap it with the wrapper and add props
// If a valid element is passed, add the props
export const wrapWithElementIfInvalid = ({
  node,
  wrapper,
  props = {},
}: {
  node: ReactNode;
  wrapper: ReactElement;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 模板遗留问题，暂时忽略
  props?: any;
}) => {
  if (!node) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
    return cloneElement(wrapper, props);
  } else if (!isValidElement(node)) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
    return cloneElement(wrapper, props, node);
  } else if (isReactFragment(node)) {
    return cloneElement(
      wrapper,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
      {
        ...props,
        // @ts-expect-error -- 历史遗留问题，暂时忽略
        className: cn(node.props?.className, props?.className),
      },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
      // @ts-expect-error -- 历史遗留问题，暂时忽略
      node.props.children,
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
  return cloneElement(node, {
    ...props,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
    // @ts-expect-error -- 历史遗留问题，暂时忽略
    className: cn(node.props?.className, props?.className),
  });
};

// Returns true if there is a single, string child element
export const isSingleStringChild = (children?: ReactNode) =>
  children &&
  Children.count(children) === 1 &&
  isValidElement(children) &&
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- 模板遗留问题，暂时忽略
  // @ts-expect-error -- 历史遗留问题，暂时忽略
  typeof children.props.children === "string";
