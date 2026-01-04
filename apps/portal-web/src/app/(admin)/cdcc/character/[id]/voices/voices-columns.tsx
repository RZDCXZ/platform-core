import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { Switch } from "@/components/ui/switch";
import { type VoiceWithAccessPolicy } from "@/features/voice";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { createAccessPolicyInVoice, deleteAccessPolicyInVoice } from "./action";
import { useVoice } from "./use-voices";

const columnHelper = createColumnHelper<VoiceWithAccessPolicy>();

export const useVoiceColumns = () => {
  const { showVoiceDetail, characterId, characterName } = useVoice();
  const { hasPermission: canPublish } = usePermission({
    requiredPermissions: [permissions.cdcc.publish],
  });
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleShelf = async (voice: VoiceWithAccessPolicy) => {
    const isListed = !!voice.accessPolicy;
    const operationName = isListed ? "下架" : "上架";
    const description = isListed
      ? `确认将 ${voice.name} 这个声音从角色 ${characterName} 下架吗?`
      : `确认将 ${voice.name} 这个声音上架至角色 ${characterName} 吗?`;

    await confirm({
      title: `声音${operationName}确认`,
      description,
      onConfirm: async () => {
        try {
          if (isListed) {
            await deleteAccessPolicyInVoice(voice, characterId);
          } else {
            await createAccessPolicyInVoice(voice, characterId);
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
      header: "声音名称",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor("showcaseAudio", {
      header: "演示音频",
      cell: ({ row }) =>
        row.original.showcaseAudio ? (
          <FileThumbnail fileUrl={row.original.showcaseAudio} />
        ) : null,
    }),
    columnHelper.accessor("voicer", {
      header: "声音作者",
    }),
    columnHelper.accessor("ttsModel.name", {
      header: "声音模型",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<VoiceWithAccessPolicy>[] = [
          {
            type: "button",
            label: "查看",
            icon: Eye,
            permissions: routes.apps.cdcc.voices.permissions,
            handler: showVoiceDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
    columnHelper.accessor("accessPolicy", {
      header: "已上架",
      meta: {
        fixed: "right",
        tooltip: "上架后，该角色能够使用该声音",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.accessPolicy}
          onCheckedChange={() => {
            if (canPublish) {
              handleShelf(row.original);
            }
          }}
          disabled={!canPublish}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
