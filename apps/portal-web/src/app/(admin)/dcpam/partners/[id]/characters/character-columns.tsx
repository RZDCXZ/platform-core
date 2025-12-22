"use client";

import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import { Switch } from "@/components/ui/switch";
import type { CharacterWithResourcePolicy } from "@/features/character";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import {
  createResourcePolicyAction,
  deleteResourcePolicyAction,
} from "./action";
import { useCharacters } from "./use-characters";

const columnHelper = createColumnHelper<CharacterWithResourcePolicy>();

export const useCharacterColumns = () => {
  const { setShowCharacterInfo, setCharacterInfo, partnerId, scope } =
    useCharacters();
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dcpam.edit],
  });
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleShelf = async (character: CharacterWithResourcePolicy) => {
    const isListed = !!character.resourcePolicy;
    const operationName = isListed ? "下架" : "上架";
    const description = isListed
      ? `确认将 ${character.name} 这个角色从企业 ${scope} 下架吗?`
      : `确认将 ${character.name} 这个角色上架至企业 ${scope} 吗?`;

    await confirm({
      title: `角色${operationName}确认`,
      description,
      onConfirm: async () => {
        try {
          if (isListed) {
            await deleteResourcePolicyAction(character, partnerId);
          } else {
            await createResourcePolicyAction(character, partnerId);
          }
          toaster.success(`${operationName}成功`);
        } catch (error) {
          toaster.error(`${operationName}失败，请重试`);
        }
      },
    });
  };

  return [
    columnHelper.accessor("name", {
      header: "角色",
      maxSize: 480,
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.avatar ? (
            <FileThumbnail
              className="flex-shrink-0"
              fileUrl={row.original.avatar}
            />
          ) : null}
          <TextTruncate text={row.original.name} />
        </div>
      ),
    }),
    columnHelper.accessor("tags", {
      header: "角色标签",
      maxSize: 480,
      cell: ({ row }) => {
        const tags = row.original.tags;
        return tags ? (
          <SmartTagList
            tags={tags.map((tag) => ({
              value: tag.id,
              label: tag.name,
              color: tag.color,
            }))}
            renderType="tag"
            preferredWidth={480}
          />
        ) : null;
      },
    }),
    columnHelper.accessor("tunedLLM", {
      header: "预训练大模型",
      cell: ({ row }) => row.original.tunedLLM?.name,
    }),
    columnHelper.accessor("voice", {
      header: "声音资源",
      cell: ({ row }) => row.original.voice?.name,
    }),
    columnHelper.accessor("deviceNum", {
      header: "绑定虚拟设备数",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<CharacterWithResourcePolicy>[] = [
          {
            type: "button",
            label: "查看",
            icon: Eye,
            permissions: routes.apps.dcpam.partner.character.view.permission,
            handler: (character) => {
              setShowCharacterInfo(true);
              setCharacterInfo(character);
            },
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
    columnHelper.accessor("resourcePolicy", {
      header: "已上架",
      meta: {
        fixed: "right",
        tooltip: "上架后，该企业在portal中能够访问该角色",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.resourcePolicy}
          onCheckedChange={() => {
            handleShelf(row.original);
          }}
          disabled={!canEdit}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
