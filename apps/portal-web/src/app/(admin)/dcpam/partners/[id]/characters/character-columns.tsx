import Image from "next/image";

import { createColumnHelper } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import type {
  Character,
  CharacterWithResourcePolicy,
} from "@/features/character";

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
  columnHelper.accessor("id", {
    header: "角色 ID",
    cell: ({ row }) => (
      <div
        className="text-primary inline-flex w-fit cursor-pointer"
        onClick={() => {
          onShowDetail(row.original);
        }}
      >
        {row.original.id.slice(-6)}
      </div>
    ),
  }),
  columnHelper.accessor("name", {
    header: "角色",
    cell: ({ row }) => (
      <div className="inline-flex items-center justify-center gap-[10px] text-sm leading-6">
        <Image
          className="rounded-full"
          alt="avatar"
          height={44}
          src={row.original.avatar ?? ""}
          width={44}
        />
        <span>{row.original.name}</span>
      </div>
    ),
  }),
  columnHelper.accessor("tags", {
    header: "角色标签",
    cell: ({ row }) => {
      const tags = row.original.tags;
      return (
        <div className="flex w-80 flex-wrap gap-3">
          {tags?.map((tag, index) => (
            <Badge
              style={{ color: tag.color, backgroundColor: `${tag.color}1A` }}
              key={`role-${index + 1}`}
            >
              {tag.name}
            </Badge>
          ))}
        </div>
      );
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
  }),
  columnHelper.accessor("resourcePolicy", {
    header: "已上架",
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
