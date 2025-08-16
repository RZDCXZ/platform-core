"use client";

import { MessageCircleMore, AudioLines, Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { SmartTagList } from "@/components/smart-tag-list";
import { type AccessPolicyListResult } from "@/features/access-policy";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { toGenderName } from "@/features/character/dto";
import { permissions, routes } from "@/lib/route";

import { useCharacters } from "./use-character";

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();

export const useCharacterColumns = () => {
  const { showCharacterDetail } = useCharacters();

  return [
    columnHelper.accessor("name", {
      header: "角色名称",
      meta: {
        fixed: "left",
      },
    }),

    columnHelper.accessor("avatar", {
      header: "角色头像",
      cell: ({ row }) =>
        row.original.avatar ? (
          <FilePreview file={row.original.avatar} className="rounded" />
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

    columnHelper.display({
      id: "chatTopics",
      header: "已配置聊天主题",
      cell: ({ row }) => {
        if (Array.isArray(row.original.accessPolicy)) {
          const chatTopics = row.original.accessPolicy.filter(
            (item: AccessPolicyListResult) =>
              item.resourceType === "CHAT_TOPIC",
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
      size: 104,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<CharacterWithAccessPolicy>[] = [
          {
            type: "link",
            label: "聊天主题",
            icon: MessageCircleMore,
            permissions: [permissions.cdcc.view],
            href: routes.apps.cdcc.chatTopics.path(row.original.id),
          },
          {
            type: "link",
            label: "声音",
            icon: AudioLines,
            permissions: [permissions.cdcc.view],
            href: routes.apps.cdcc.voices.path(row.original.id),
          },
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            permissions: [permissions.cdcc.view],
            handler: showCharacterDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
