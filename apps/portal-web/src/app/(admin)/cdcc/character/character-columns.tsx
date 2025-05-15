"use client";

import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { FilePreview } from "@repo/ui/file-preview";
import { DiscAlbum, MessageCircleHeart } from "@repo/ui/icons";
import { TextTruncate } from "@repo/ui/text-truncate";
import { Tooltip } from "@repo/ui/tooltip";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { Badge } from "@/components/ui/badge";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { toGenderName } from "@/features/character/dto";
import type { ChatTopicWithAccessPolicy } from "@/features/chat-topics";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();
export const characterColumns = () => [
  columnHelper.accessor("name", {
    header: "角色名称",
  }),
  columnHelper.accessor("id", {
    header: "角色 ID",
  }),
  columnHelper.accessor("avatar", {
    header: "角色头像",
    cell: ({ row }) =>
      row.original.avatar ? <FilePreview file={row.original.avatar} /> : null,
  }),
  columnHelper.accessor("series", {
    header: "角色系列",
  }),
  columnHelper.accessor("gender", {
    header: "角色性别",
    cell: ({ row }) =>
      row.original.gender ? toGenderName(row.original.gender) : "--",
  }),
  columnHelper.accessor("tags", {
    header: "角色标签",
    cell: ({ row }) =>
      row.original.tags ? (
        <div className="flex max-w-96 flex-wrap items-center gap-1">
          {row.original.tags.map((tag) => (
            <Badge key={tag.id}>{tag.name}</Badge>
          ))}
        </div>
      ) : null,
  }),
  columnHelper.accessor("designer.name", {
    header: "创作者名称",
    cell: ({ getValue }) => <TextTruncate maxLength={15} text={getValue()} />,
  }),
  columnHelper.accessor("animator.name", {
    header: "动画作者名称",
    cell: ({ getValue }) => <TextTruncate maxLength={15} text={getValue()} />,
  }),
  columnHelper.accessor("accessPolicy", {
    header: "已配置聊天主题",
    cell: ({ row }) => {
      if (Array.isArray(row.original.accessPolicy)) {
        return (
          <div className="flex max-w-80 flex-wrap items-center gap-1">
            {row.original.accessPolicy.map(
              (item: ChatTopicWithAccessPolicy) => (
                <Badge className="truncate" key={item.id}>
                  {item.title}
                </Badge>
              ),
            )}
          </div>
        );
      }
      return null;
    },
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => <CharacterTableAction id={row.original.id} />,
  }),
];
function CharacterTableAction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard requiredPermissions={[permissions.cdcc.view]}>
        <Link aria-label="Show partner link" href={`#/${id}`}>
          <Tooltip
            color="secondary"
            dataTheme="light"
            message="专辑"
            position="top"
          >
            <Button
              aria-label="Show role"
              color="ghost"
              shape="square"
              size="sm"
            >
              <DiscAlbum className="text-base-content/70" size={16} />
            </Button>
          </Tooltip>
        </Link>
      </PermissionGuard>
      <PermissionGuard requiredPermissions={[permissions.cdcc.view]}>
        <Link
          aria-label="Show partner link"
          href={routes.apps.cdcc.chatTopics.character.view.path(id)}
        >
          <Tooltip
            color="secondary"
            dataTheme="light"
            message="聊天主题"
            position="top"
          >
            <Button
              aria-label="Show role"
              color="ghost"
              shape="square"
              size="sm"
            >
              <MessageCircleHeart className="text-base-content/70" size={16} />
            </Button>
          </Tooltip>
        </Link>
      </PermissionGuard>
    </div>
  );
}
