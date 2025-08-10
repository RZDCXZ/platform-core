"use client";

import RiveCanvas from "@rive-app/react-canvas";

interface RivePreviewProps {
  file: string | Blob;
}

/**
 * Rive动画预览组件
 */
export function RivePreview({ file }: RivePreviewProps) {
  const src = typeof file === "string" ? file : URL.createObjectURL(file);

  return (
    <div className="flex size-full flex-1 items-center justify-center">
      <RiveCanvas
        // 强制每次 src 变化时重新挂载, RiveCanvas 内部应该不监听 src 的变化, 理由是 src 改变了但是没有重新渲染, 无奈加了 key 属性
        key={src}
        className="size-full object-contain"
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
  );
}

export default RivePreview;
