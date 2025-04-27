import type { ComponentType, HTMLAttributes, ReactElement } from "react";

import { Tree as BaseTree } from "react-arborist";
import useResizeObserver from "use-resize-observer";

import { cn } from "../../helpers";

import { TreeNode } from "./tree-node";
import type { NodeToolbarProps, TreeData } from "./types";

export type TreeProps = HTMLAttributes<HTMLDivElement> & {
  data: TreeData[];
  disableDrag?: boolean;
  onSelectNode?: (node: TreeData | TreeData[]) => void;
  onViewNode?: (node: TreeData, e: React.MouseEvent) => void;
  canView?: boolean;
  onDeleteNode?: (node: TreeData) => void;
  canDelete?: boolean;
  onCreateChildNode?: (node: TreeData, e: React.MouseEvent) => void;
  canCreate?: boolean;
  disableMultiSelection?: boolean;
  selectedNode?: string;
  toolbarComponent?: ComponentType<NodeToolbarProps<TreeData>>;
};

function Tree({
  className,
  data,
  disableDrag = true,
  disableMultiSelection = true,
  onSelectNode,
  selectedNode,
  onViewNode,
  canView = false,
  onDeleteNode,
  canDelete = false,
  onCreateChildNode,
  canCreate = false,
  ...props
}: TreeProps): ReactElement {
  const classes = cn("", className, {});
  const { ref, width, height } = useResizeObserver();

  return (
    <div className={classes} ref={ref} {...props}>
      <BaseTree
        // eslint-disable-next-line react/no-children-prop -- 这里只能通过这种方式传递额外的属性
        children={(nodeRenderProps) => (
          <TreeNode
            {...nodeRenderProps}
            canCreate={canCreate}
            canDelete={canDelete}
            canView={canView}
            onCreateChildNode={(node, e) => onCreateChildNode?.(node, e)}
            onDeleteNode={onDeleteNode}
            onViewNode={(node, e) => onViewNode?.(node, e)}
          />
        )}
        className="!ui-overflow-visible"
        data={data}
        disableDrag={disableDrag}
        disableMultiSelection={disableMultiSelection}
        height={height}
        onSelect={(nodes) => {
          if (nodes.length > 0) {
            disableMultiSelection
              ? onSelectNode?.(nodes[0].data)
              : onSelectNode?.(nodes.map((node) => node.data));
          }
        }}
        rowClassName="ui-cursor-pointer ui-text-sm ui-flex ui-justify-items-center"
        rowHeight={30}
        selection={selectedNode}
        width={width}
      />
    </div>
  );
}

export { Tree };
