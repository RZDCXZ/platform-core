import { Eye } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { type VoiceWithAccessPolicy } from "@/features/voice";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<VoiceWithAccessPolicy>();
interface VoiceColumnsProps {
  onSetPolicy?: (voice: VoiceWithAccessPolicy) => void;
  canPublish?: boolean;
  onShowDetail: (voice: VoiceWithAccessPolicy) => void;
}

export const getVoiceColumns = ({
  onSetPolicy,
  canPublish,
  onShowDetail
}: VoiceColumnsProps) => [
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
        <FilePreview
          file={row.original.showcaseAudio}
          className="rounded"
        />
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
    cell: ({ row }) => (
      <VoiceTableAction
        voice={row.original}
        onShowDetail={onShowDetail}
      />
    ),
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
          onSetPolicy?.(row.original);
        }}
        disabled={!canPublish}
        className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
      />
    ),
  }),
];

function VoiceTableAction({
  voice,
  onShowDetail,
}: {
  voice: VoiceWithAccessPolicy;
  onShowDetail: (voice: VoiceWithAccessPolicy) => void;
}) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard
        requiredPermissions={routes.apps.cdcc.voices.permissions}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show voice"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(voice);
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
