/**
 * 文件名叠加层组件
 */

import React from "react";

import { getNameLimitClass } from "@/components/file-viewer/utils/thumbnail";
import { cn } from "@/lib/utils";

interface FileNameOverlayProps {
  name?: string;
  nameLines?: number;
  show: boolean;
}

export const FileNameOverlay: React.FC<FileNameOverlayProps> = ({
  name,
  nameLines = 2,
  show,
}) => {
  if (!show || !name) return null;

  const nameLimitClass = getNameLimitClass(nameLines);

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-1 text-xs text-white">
      <div className={cn("text-center", nameLimitClass)} title={name}>
        {name}
      </div>
    </div>
  );
};
