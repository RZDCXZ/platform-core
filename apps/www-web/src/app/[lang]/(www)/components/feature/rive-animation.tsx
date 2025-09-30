import { Alignment, Fit, Layout, useRive } from "@rive-app/react-canvas";

export function RiveAnimation({ src }: { src: string }) {
  const { RiveComponent } = useRive({
    src,
    stateMachines: "State Machine 1",
    autoplay: true,
    layout: new Layout({
      fit: Fit.FitWidth,
      alignment: Alignment.Center,
    }),
  });

  return <RiveComponent className="h-full w-full" />;
}
