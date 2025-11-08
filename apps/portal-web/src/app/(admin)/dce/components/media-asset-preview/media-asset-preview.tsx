import { FilePreview } from "@/components/file-preview";
import { MediaAssets } from "@/features/common/media-asset";

interface MediaAssetPreviewProps {
  assets?: MediaAssets;
}

export const MediaAssetPreview = ({ assets }: MediaAssetPreviewProps) => {
  const asset = assets?.riv || assets?.mp4 || assets?.gif || assets?.image;

  return (
    <div className="flex items-center justify-start">
      {asset?.url ? (
        <FilePreview file={asset.url} className="rounded" />
      ) : (
        <div className="text-foreground/35 flex size-[44px] items-center justify-start">
          无
        </div>
      )}
    </div>
  );
};
