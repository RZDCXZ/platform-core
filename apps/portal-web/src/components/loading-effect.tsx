import { Skeleton } from "./ui/skeleton";

interface LoadingEffectProps {
  width?: number;
  height?: number;
  className?: string;
}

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
