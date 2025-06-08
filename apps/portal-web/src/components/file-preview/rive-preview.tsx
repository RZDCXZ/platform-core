"use client";

import RiveCanvas from "@rive-app/react-canvas";

// eslint-disable-next-line import/no-named-as-default -- Rive is a default export

interface RivePreviewProps {
  file: string | Blob;
}

/**
 * Rive动画预览组件
 */
export function RivePreview({ file }: RivePreviewProps) {
  const src = typeof file === "string" ? file : URL.createObjectURL(file);

  return (
    <div className="flex size-full items-center justify-center">
      <div className="aspect-video size-full max-h-[80vh] max-w-3xl">
        <RiveCanvas
          className="size-full"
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
