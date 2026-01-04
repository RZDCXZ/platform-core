import { Eye } from "lucide-react";

import {
  createAccessPolicyInSeries,
  deleteAccessPolicyInSeries,
} from "@/app/(admin)/dcps/series/[id]/characters/action";
import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import { Switch } from "@/components/ui/switch";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { useCharactersInSeries } from "./use-characters";

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();

export const useCharacterColumnsInSeries = () => {
  const {
    setShowCharacterInfo,
    setCharacterInfo,
    seriesId,
    seriesNo,
    seriesName,
  } = useCharactersInSeries();

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dcps.edit],
  });

  const handleShelf = async (character: CharacterWithAccessPolicy) => {
    const isListed = !!character.accessPolicy;
    const operationName = isListed ? "下架" : "上架";

    await confirm({
      title: `角色${operationName}确认`,
      description: `确认将 ${character.name} 从设备系列 ${seriesName} ${operationName}吗?`,
      onConfirm: async () => {
        try {
          if (isListed) {
            await deleteAccessPolicyInSeries(character, seriesId);
          } else {
            await createAccessPolicyInSeries(character, seriesId, seriesNo);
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
      minSize: 200,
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
        const actions: TableAction<CharacterWithAccessPolicy>[] = [
          {
            type: "button",
            label: "查看",
            icon: Eye,
            permissions: routes.apps.dcps.series.character.view.permission,
            handler: (character) => {
              setShowCharacterInfo(true);
              setCharacterInfo(character);
            },
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
    columnHelper.accessor("accessPolicy", {
      header: "已上架",
      meta: {
        fixed: "right",
        tooltip: "上架后，该设备系列的用户能够访问该角色",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.accessPolicy}
          onCheckedChange={() => {
            handleShelf(row.original);
          }}
          disabled={!canShelf}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
