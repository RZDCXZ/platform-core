import { FileThumbnail } from "@/components/file-viewer";
import { MediaAssets } from "@/features/common/media-asset";

interface MediaAssetPreviewProps {
  assets?: MediaAssets;
}

export const MediaAssetPreview = ({ assets }: MediaAssetPreviewProps) => {
  const asset = assets?.riv || assets?.mp4 || assets?.gif || assets?.image;

  return (
    <div className="flex items-center justify-start">
      {asset?.url ? (
        <FileThumbnail key={asset.url} fileUrl={asset.url} />
      ) : (
        <div className="text-foreground/35 flex size-[44px] items-center justify-start text-sm">
          无
        </div>
      )}
    </div>
  );
};
