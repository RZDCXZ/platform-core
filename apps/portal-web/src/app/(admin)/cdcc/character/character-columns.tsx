"use client";

import { MessageCircleMore, AudioLines } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { TextTruncate } from "@/components/text-truncate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type AccessPolicyListResult } from "@/features/access-policy";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { toGenderName } from "@/features/character/dto";
import { permissions, routes } from "@/lib/route";

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();
export const characterColumns = () => [
  columnHelper.accessor("name", {
    header: "角色名称",
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => <CharacterTableAction id={row.original.id} />,
  }),
  columnHelper.accessor("id", {
    header: "角色 ID",
  }),
  columnHelper.accessor("avatar", {
    header: "角色头像",
    cell: ({ row }) =>
      row.original.avatar ? (
        <FilePreview className="rounded-full" file={row.original.avatar} />
      ) : null,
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
            <Badge
              style={{ color: tag.color, backgroundColor: `${tag.color}1A` }}
              key={tag.id}
            >
              {tag.name}
            </Badge>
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
            {row.original.accessPolicy
              .filter(
                (item: AccessPolicyListResult) =>
                  item.resourceType === "CHAT_TOPIC",
              )
              .map((item: AccessPolicyListResult) => (
                <Badge
                  style={{
                    color: item.chatTopic?.themeColor ?? "#00a4da",
                    backgroundColor: `${item.chatTopic?.themeColor ?? "#00a4da"}1A`,
                  }}
                  key={item.id}
                >
                  {item.title}
                </Badge>
              ))}
          </div>
        );
      }
      return null;
    },
  }),
  columnHelper.accessor("accessPolicy", {
    header: "已配置声音",
    cell: ({ row }) => {
      if (Array.isArray(row.original.accessPolicy)) {
        return (
          <div className="flex max-w-80 flex-wrap items-center gap-1">
            {row.original.accessPolicy
              .filter(
                (item: AccessPolicyListResult) => item.resourceType === "VOICE",
              )
              .map((item: AccessPolicyListResult) => (
                <Badge className="text-primary bg-primary/10" key={item.id}>
                  {item.title}
                </Badge>
              ))}
          </div>
        );
      }
      return null;
    },
  }),
];
function CharacterTableAction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard requiredPermissions={[permissions.cdcc.view]}>
        <Link
          aria-label="Show partner link"
          href={routes.apps.cdcc.chatTopics.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button aria-label="Show role" variant="ghost" size="sm">
                <MessageCircleMore
                  className="aspect-square shrink-0"
                  size={16}
                />
              </Button>
            </TooltipTrigger>
            <TooltipContent>聊天主题</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>
      <PermissionGuard requiredPermissions={[permissions.cdcc.view]}>
        <Link
          aria-label="Show voice link"
          href={routes.apps.cdcc.voices.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button aria-label="Show voice" variant="ghost" size="sm">
                <AudioLines className="aspect-square shrink-0" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>声音</TooltipContent>
          </Tooltip>
        </Link>
      </PermissionGuard>
    </div>
  );
}
