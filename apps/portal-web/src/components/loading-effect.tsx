import { Skeleton } from "@repo/ui/skeleton";

import type { SkeletonProps } from "@repo/ui/skeleton";

type LoadingEffectProps = {
  width?: number;
  height?: number;
} & SkeletonProps;

function LoadingEffect({ width, height, className }: LoadingEffectProps) {
  return (
    <Skeleton
      className={className}
      style={{
        width,
        height,
      }}
    />
  );
}

export { LoadingEffect };
