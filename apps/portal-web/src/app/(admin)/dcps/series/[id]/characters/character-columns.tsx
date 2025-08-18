import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import { Switch } from "@/components/ui/switch";
import type { CharacterWithAccessPolicy } from "@/features/character";
import { usePermission } from "@/hooks/use-permission";
import { permissions, routes } from "@/lib/route";

import { useCharactersInSeries } from "./use-characters";

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();

export const useCharacterColumnsInSeries = () => {
  const { setShowCharacterInfo, setCharacterInfo, showAccessPolicyOperation } =
    useCharactersInSeries();

  const { hasPermission: canShelf } = usePermission({
    requiredPermissions: [permissions.dcps.edit],
  });

  return [
    columnHelper.accessor("name", {
      header: "角色",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          {row.original.avatar ? (
            <FilePreview
              className="flex-shrink-0 rounded"
              file={row.original.avatar}
              objectFit="cover"
            />
          ) : null}
          <TextTruncate text={row.original.name} />
        </div>
      ),
    }),
    columnHelper.accessor("tags", {
      header: "角色标签",
      cell: ({ row }) => {
        const tags = row.original.tags;
        return tags ? (
          <div className="w-80">
            <SmartTagList
              tags={tags.map((tag) => ({
                value: tag.id,
                label: tag.name,
                color: tag.color,
              }))}
              renderType="tag"
              className="w-full"
            />
          </div>
        ) : null;
      },
    }),
    columnHelper.accessor("voice", {
      header: "声音资源",
      cell: ({ row }) => row.original.name,
    }),
    columnHelper.accessor("deviceNum", {
      header: "绑定虚拟设备数",
      size: 128,
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      size: 64,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<CharacterWithAccessPolicy>[] = [
          {
            type: "button",
            label: "详细信息",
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
      size: 72,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.accessPolicy}
          onCheckedChange={() => {
            showAccessPolicyOperation?.(row.original);
          }}
          disabled={!canShelf}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
