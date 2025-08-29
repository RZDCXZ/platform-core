"use client";

import { AudioLines, Eye, MessageCircleMore } from "lucide-react";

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
      cell: ({ row }) =>
        row.original.gender ? toGenderName(row.original.gender) : "--",
    }),
    columnHelper.accessor("tags", {
      header: "角色标签",
      maxSize: 480,
      cell: ({ row }) =>
        row.original.tags ? (
          <SmartTagList
            tags={row.original.tags.map((tag) => ({
              value: tag.id,
              label: tag.name,
              color: tag.color,
            }))}
            renderType="tag"
            preferredWidth={480}
          />
        ) : null,
    }),

    columnHelper.display({
      id: "chatTopics",
      header: "已配置聊天主题",
      maxSize: 480,
      cell: ({ row }) => {
        if (Array.isArray(row.original.accessPolicy)) {
          const chatTopics = row.original.accessPolicy.filter(
            (item: AccessPolicyListResult) =>
              item.resourceType === "CHAT_TOPIC",
          );
          return chatTopics.length > 0 ? (
            <SmartTagList
              tags={chatTopics.map((item: AccessPolicyListResult, index) => ({
                value: item.id || `${item.title}-${index}`,
                label: item.title,
                color: item.chatTopic?.themeColor ?? "",
              }))}
              renderType="tag"
              preferredWidth={480}
            />
          ) : null;
        }
        return null;
      },
    }),
    columnHelper.display({
      id: "voices",
      header: "已配置声音",
      maxSize: 480,
      cell: ({ row }) => {
        if (Array.isArray(row.original.accessPolicy)) {
          const voices = row.original.accessPolicy.filter(
            (item: AccessPolicyListResult) => item.resourceType === "VOICE",
          );
          return voices.length > 0 ? (
            <SmartTagList
              tags={voices.map((item: AccessPolicyListResult, index) => ({
                value: item.id || `${item.title}-${index}`,
                label: item.title,
              }))}
              renderType="tag"
              preferredWidth={480}
            />
          ) : null;
        }
        return null;
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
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
