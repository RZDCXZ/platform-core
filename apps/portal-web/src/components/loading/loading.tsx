import * as React from "react";
import {
  ClipLoader,
  BeatLoader,
  RingLoader,
  BounceLoader,
  BarLoader,
  SyncLoader,
  CircleLoader,
  ClimbingBoxLoader,
  ClockLoader,
  DotLoader,
  FadeLoader,
  GridLoader,
  HashLoader,
  MoonLoader,
  PacmanLoader,
  PropagateLoader,
  PuffLoader,
  PulseLoader,
  RiseLoader,
  RotateLoader,
  ScaleLoader,
  SkewLoader,
  SquareLoader,
} from "react-spinners";

import { cn } from "@/lib/utils";

export type LoadingVariant =
  | "clip"
  | "beat"
  | "ring"
  | "bounce"
  | "bar"
  | "sync"
  | "circle"
  | "climbingBox"
  | "clock"
  | "dot"
  | "fade"
  | "grid"
  | "hash"
  | "moon"
  | "pacman"
  | "propagate"
  | "puff"
  | "pulse"
  | "rise"
  | "rotate"
  | "scale"
  | "skew"
  | "square";

export interface LoadingProps {
  size?: number;
  color?: string;
  variant?: LoadingVariant;
  className?: string;
  style?: React.CSSProperties;
}

const loaderMap = {
  clip: ClipLoader,
  beat: BeatLoader,
  ring: RingLoader,
  bounce: BounceLoader,
  bar: BarLoader,
  sync: SyncLoader,
  circle: CircleLoader,
  climbingBox: ClimbingBoxLoader,
  clock: ClockLoader,
  dot: DotLoader,
  fade: FadeLoader,
  grid: GridLoader,
  hash: HashLoader,
  moon: MoonLoader,
  pacman: PacmanLoader,
  propagate: PropagateLoader,
  puff: PuffLoader,
  pulse: PulseLoader,
  rise: RiseLoader,
  rotate: RotateLoader,
  scale: ScaleLoader,
  skew: SkewLoader,
  square: SquareLoader,
};

export function Loading({
  size = 32,
  color = "#409eff",
  variant = "clip",
  className,
  style,
  ...props
}: LoadingProps) {
  const Loader = loaderMap[variant];
  return (
    <span className={cn("inline-flex", className)} style={style} {...props}>
      <Loader size={size} color={color} />
    </span>
  );
}
