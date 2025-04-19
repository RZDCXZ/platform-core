"use client";

import React from "react";

// eslint-disable-next-line import/no-named-as-default -- Rive is a default export
import Rive from "@rive-app/react-canvas";

interface RivePreviewProps {
  file: string | Blob;
}

/**
 * Rive动画预览组件
 */
export function RivePreview({ file }: RivePreviewProps): React.ReactElement {
  const src = typeof file === "string" ? file : URL.createObjectURL(file);

  return (
    <div className="ui-w-full ui-h-full ui-flex ui-items-center ui-justify-center">
      <div className="ui-w-full ui-h-full ui-max-w-3xl ui-max-h-[80vh] ui-aspect-video">
        <Rive
          className="ui-w-full ui-h-full"
          onLoad={() => {
            // 如果是Blob类型，加载完成后释放URL
            if (typeof file !== "string") {
              return () => {
                URL.revokeObjectURL(src);
              };
            }
            return undefined;
          }}
          src={src}
        />
      </div>
    </div>
  );
}

export default RivePreview;
