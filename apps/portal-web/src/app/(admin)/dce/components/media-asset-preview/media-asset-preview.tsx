import { FilePreview } from "@/components/file-preview";
import { MediaAssets } from "@/features/character/types";

interface MediaAssetPreviewProps {
  assets?: MediaAssets;
}

export const MediaAssetPreview = ({ assets }: MediaAssetPreviewProps) => {
  const asset = assets?.riv || assets?.mp4 || assets?.gif || assets?.image;

  return (
    <div className="flex items-center justify-center">
      {asset?.url ? (
        <FilePreview file={asset.url} className="rounded" />
      ) : (
        <div className="text-foreground/35 flex size-[44px] items-center justify-center">
          无
        </div>
      )}
    </div>
  );
};
