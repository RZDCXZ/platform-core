import { createColumnHelper } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { Switch } from "@/components/ui/switch";
import { type VoiceWithAccessPolicy } from "@/features/voice";

const columnHelper = createColumnHelper<VoiceWithAccessPolicy>();
interface VoiceColumnsProps {
  onSetPolicy?: (voice: VoiceWithAccessPolicy) => void;
  canPublish?: boolean;
}

export const getVoiceColumns = ({
  onSetPolicy,
  canPublish,
}: VoiceColumnsProps) => [
  columnHelper.accessor("name", {
    header: "声音名称",
    meta: {
      fixed: "left",
    },
  }),
  columnHelper.accessor("id", {
    header: "声音 ID",
    size: 216,
    cell: ({ row }) => row.original.id.slice(-6),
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
