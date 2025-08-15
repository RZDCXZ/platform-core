import { Eye } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type {
  Character,
  CharacterWithResourcePolicy,
} from "@/features/character";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<CharacterWithResourcePolicy>();
interface CharacterColumnsProps {
  onShowDetail: (character: Character) => void;
  onSetPolicy?: (character: CharacterWithResourcePolicy) => void;
  isDisabled?: boolean;
}

export const getCharacterColumns = ({
  onShowDetail,
  onSetPolicy,
  isDisabled,
}: CharacterColumnsProps) => [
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
    columnHelper.accessor("tunedLLM", {
      header: "预训练大模型",
      cell: ({ row }) => row.original.name,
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
      cell: ({ row }) => (
        <CharacterTableAction
          character={row.original}
          onShowDetail={onShowDetail}
        />
      ),
    }),
    columnHelper.accessor("resourcePolicy", {
      header: "已上架",
      size: 72,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.resourcePolicy}
          onCheckedChange={() => {
            onSetPolicy?.(row.original);
          }}
          disabled={isDisabled}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];

function CharacterTableAction({
  character,
  onShowDetail,
}: {

  character: Character;
  onShowDetail: (character: Character) => void;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard
        requiredPermissions={
          routes.apps.dcpam.partner.character.view.permission
        }
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show character"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(character);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>

    </div>
  );
}
