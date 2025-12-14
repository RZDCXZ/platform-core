import { CircleMinus } from "lucide-react";

import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import { TextTruncate } from "@/components/text-truncate";
import type { DigitalContentInfo } from "@/features/push/message";

interface DigitalContentListProps {
  digitalContentInfos: DigitalContentInfo[];
  onDelete?: (index: number) => void;
}

export function DigitalContentList({
  digitalContentInfos,
  onDelete,
}: DigitalContentListProps) {
  if (!digitalContentInfos || digitalContentInfos.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 mb-2">
      {digitalContentInfos.map((info, index) => {
        const isCharacter = info.type === "CHARACTOR";
        const resource = isCharacter ? info.character : info.chatTopic;

        if (!resource) {
          return null;
        }

        const avatarAssets = isCharacter
          ? info.character?.mediaAssets?.avatar
          : info.chatTopic?.mediaAssets?.avatar;

        const name = isCharacter
          ? info.character?.name
          : info.chatTopic?.title;

        const typeLabel = isCharacter ? "角色" : "聊天主题";

        return (
          <div
            key={index}
            className="flex items-center gap-3 rounded-lg pl-3"
          >
            <div className="shrink-0">
              <MediaAssetPreview assets={avatarAssets} />
            </div>
            <div className="flex flex-1 items-center gap-3 min-w-0">
              <span className="text-sm w-[70px] shrink-0">
                {typeLabel}
              </span>
              <div className="flex-1 min-w-0">
                <TextTruncate text={name || ""} lines={1} />
              </div>
            </div>
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(index)}
                className="text-foreground/60 hover:text-foreground/80 cursor-pointer transition-colors"
              >
                <CircleMinus className="h-4 w-4" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
