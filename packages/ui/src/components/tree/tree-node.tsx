import type { NodeRendererProps } from "react-arborist";

import { cn } from "../../helpers";
import { Button } from "../button";
import { ChevronDown, ChevronUp, Eye, Minus, Plus } from "../icons";
import { Tooltip } from "../tooltip";

import type { TreeData } from "./types";

type TreeNodeProps<T> = NodeRendererProps<T> & {
  onViewNode?: (node: TreeData, e: React.MouseEvent) => void;
  canView?: boolean;
  onDeleteNode?: (node: TreeData) => void;
  canDelete?: boolean;
  onCreateChildNode?: (node: TreeData, e: React.MouseEvent) => void;
  canCreate?: boolean;
};

function TreeNode({
  node,
  style,
  dragHandle,
  onViewNode,
  canView,
  onDeleteNode,
  canDelete,
  onCreateChildNode,
  canCreate,
}: TreeNodeProps<TreeData>) {
  return (
    <div
      className={cn(
        "ui-flex ui-items-center ui-justify-start ui-w-full ui-gap-2",
        {
          "ui-bg-base-200": node.isSelected,
        },
      )}
      ref={dragHandle}
      style={style}
    >
      {/* 左侧：折叠/展开按钮，固定宽度 */}
      {node.isInternal ? (
        <div
          className="ui-flex-none"
          data-cy="tree-collapse-button"
          onClick={() => {
            node.toggle();
          }}
        >
          {node.isOpen ? <ChevronUp width={16} /> : <ChevronDown width={16} />}
        </div>
      ) : null}

      {/* 中间部分：可伸缩 */}
      <Tooltip
        className="ui-z-50 ui-min-w-0 ui-flex ui-items-center"
        message={node.data.name}
      >
        <div className="ui-truncate">{node.data.name}</div>
      </Tooltip>

      {/* 右侧：固定宽度的操作按钮 */}
      {node.isSelected ? (
        <div className="flex-none inline-flex gap-1">
          {canView ? (
            <Button
              aria-label="show node"
              color="ghost"
              data-cy="tree-view-button"
              onClick={(e) => {
                onViewNode?.(node.data, e);
              }}
              shape="square"
              size="xs"
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          ) : null}

          {canCreate ? (
            <Button
              aria-label="create node"
              color="ghost"
              data-cy="tree-create-button"
              onClick={(e) => {
                onCreateChildNode?.(node.data, e);
              }}
              shape="square"
              size="xs"
            >
              <Plus className="text-base-content/70" size={16} />
            </Button>
          ) : null}

          {canDelete ? (
            <Button
              aria-label="delete node"
              color="ghost"
              data-cy="tree-delete-button"
              onClick={() => {
                onDeleteNode?.(node.data);
              }}
              shape="square"
              size="xs"
            >
              <Minus className="text-base-content/70" size={16} />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { TreeNode };
