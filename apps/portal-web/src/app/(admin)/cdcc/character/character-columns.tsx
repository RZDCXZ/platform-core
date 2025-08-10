"use client";

import { MessageCircleMore, AudioLines } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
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
    meta: {
      fixed: "left",
    },
  }),
  columnHelper.accessor("id", {
    header: "角色 ID",
    size: 216,
  }),
  columnHelper.accessor("avatar", {
    header: "角色头像",
    cell: ({ row }) =>
      row.original.avatar ? (
        <FilePreview file={row.original.avatar} className="rounded" />
      ) : null,
  }),
  columnHelper.accessor("series", {
    header: "角色系列",
    cell: ({ row }) =>
      row.original.series ? (
        <div className="w-30">
          <SmartTagList
            tags={row.original.series.map((series) => ({
              value: series,
              label: series.toString(),
            }))}
            renderType="text"
            className="w-full"
          />
        </div>
      ) : null,
  }),
  columnHelper.accessor("gender", {
    header: "角色性别",
    size: 88,
    cell: ({ row }) =>
      row.original.gender ? toGenderName(row.original.gender) : "--",
  }),
  columnHelper.accessor("tags", {
    header: "角色标签",
    cell: ({ row }) =>
      row.original.tags ? (
        <div className="w-50">
          <SmartTagList
            tags={row.original.tags.map((tag) => ({
              value: tag.id,
              label: tag.name,
              color: tag.color,
            }))}
            renderType="tag"
            className="w-full"
          />
        </div>
      ) : null,
  }),
  columnHelper.accessor("designer.name", {
    header: "创作者名称",
    cell: ({ getValue }) => <TextTruncate text={getValue()} />,
  }),
  columnHelper.accessor("animator.name", {
    header: "动画作者名称",
    cell: ({ getValue }) => <TextTruncate text={getValue()} />,
  }),
  columnHelper.display({
    id: "chatTopics",
    header: "已配置聊天主题",
    cell: ({ row }) => {
      if (Array.isArray(row.original.accessPolicy)) {
        const chatTopics = row.original.accessPolicy.filter(
          (item: AccessPolicyListResult) => item.resourceType === "CHAT_TOPIC",
        );
        return chatTopics.length > 0 ? (
          <div className="w-50">
            <SmartTagList
              tags={chatTopics.map((item: AccessPolicyListResult, index) => ({
                value: item.id || `${item.title}-${index}`,
                label: item.title,
                color: item.chatTopic?.themeColor ?? "#00a4da",
              }))}
              renderType="tag"
              className="w-full"
            />
          </div>
        ) : null;
      }
      return null;
    },
  }),
  columnHelper.display({
    id: "voices",
    header: "已配置声音",
    cell: ({ row }) => {
      if (Array.isArray(row.original.accessPolicy)) {
        const voices = row.original.accessPolicy.filter(
          (item: AccessPolicyListResult) => item.resourceType === "VOICE",
        );
        return voices.length > 0 ? (
          <div className="w-50">
            <SmartTagList
              tags={voices.map((item: AccessPolicyListResult, index) => ({
                value: item.id || `${item.title}-${index}`,
                label: item.title,
              }))}
              renderType="tag"
              className="w-full"
            />
          </div>
        ) : null;
      }
      return null;
    },
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    size: 76,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => <CharacterTableAction id={row.original.id} />,
  }),
];
function CharacterTableAction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard requiredPermissions={[permissions.cdcc.view]}>
        <Link
          aria-label="Show partner link"
          href={routes.apps.cdcc.chatTopics.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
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
              <Button
                aria-label="Show voice"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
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
