import { ChevronDown, ChevronUp, Eye, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import type { TreeData } from "./types";
import type { NodeRendererProps } from "react-arborist";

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
        "flex w-full items-center justify-between gap-2 rounded-lg",
        {
          "bg-sidebar-primary": node.isSelected,
        },
      )}
      ref={dragHandle}
      style={style}
    >
      <div className="ml-2 flex items-center justify-start gap-2">
        {/* 左侧：折叠/展开按钮，固定宽度 */}
        {node.isInternal ? (
          <div
            className="flex-none"
            data-cy="tree-collapse-button"
            onClick={() => {
              node.toggle();
            }}
          >
            {node.isOpen ? (
              <ChevronUp width={16} />
            ) : (
              <ChevronDown width={16} />
            )}
          </div>
        ) : null}

        {/* 中间部分：可伸缩 */}
        <Tooltip>
          <TooltipTrigger>
            <div className="truncate">{node.data.name}</div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{node.data.name}</p>
          </TooltipContent>
        </Tooltip>
      </div>

      {/* 右侧：固定宽度的操作按钮 */}
      {node.isSelected ? (
        <div className="mr-2 inline-flex flex-none items-center gap-1">
          {canView ? (
            <Button
              aria-label="show node"
              className="h-4 w-4"
              variant="link"
              data-cy="tree-view-button"
              onClick={(e) => {
                onViewNode?.(node.data, e);
              }}
              size="sm"
            >
              <Eye className="text-foreground/70" size={16} />
            </Button>
          ) : null}

          {canCreate ? (
            <Button
              aria-label="create node"
              className="h-4 w-4"
              variant="link"
              data-cy="tree-create-button"
              onClick={(e) => {
                onCreateChildNode?.(node.data, e);
              }}
              size="sm"
            >
              <Plus className="text-foreground/70" size={16} />
            </Button>
          ) : null}

          {canDelete ? (
            <Button
              aria-label="delete node"
              className="h-4 w-4"
              variant="link"
              data-cy="tree-delete-button"
              onClick={() => {
                onDeleteNode?.(node.data);
              }}
              size="sm"
            >
              <Trash2 className="text-error" size={16} />
            </Button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export { TreeNode };
