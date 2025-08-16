import { Eye } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { Switch } from "@/components/ui/switch";
import { type VoiceWithAccessPolicy } from "@/features/voice";
import { usePermission } from "@/hooks/use-permission";
import { permissions, routes } from "@/lib/route";

import { useVoice } from "./use-voices";

const columnHelper = createColumnHelper<VoiceWithAccessPolicy>();

export const useVoiceColumns = () => {
  const { showVoiceDetail, showAccessPolicyOperation } = useVoice();
  const { hasPermission: canPublish } = usePermission({
    requiredPermissions: [permissions.cdcc.publish],
  });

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
          <FilePreview file={row.original.showcaseAudio} className="rounded" />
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
      size: 64,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<VoiceWithAccessPolicy>[] = [
          {
            type: "button",
            label: "详细信息",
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
      size: 72,
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.accessPolicy}
          onCheckedChange={() => {
            if (canPublish) {
              showAccessPolicyOperation(row.original);
            }
          }}
          disabled={!canPublish}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
  ];
};
