"use client";

import RiveCanvas from "@rive-app/react-canvas";
import React from "react";

// eslint-disable-next-line import/no-named-as-default -- Rive is a default export

interface RivePreviewProps {
  file: string | Blob;
}

/**
 * Rive动画预览组件
 */
export function RivePreview({ file }: RivePreviewProps): React.ReactElement {
  const src = typeof file === "string" ? file : URL.createObjectURL(file);

  return (
    <div className="ui-flex ui-size-full ui-items-center ui-justify-center">
      <div className="ui-aspect-video ui-size-full ui-max-h-[80vh] ui-max-w-3xl">
        <RiveCanvas
          className="ui-size-full"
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
