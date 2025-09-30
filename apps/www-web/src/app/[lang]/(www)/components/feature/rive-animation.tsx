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

  const handleClick = (e: React.MouseEvent) => {
    const canvas = e.currentTarget as HTMLElement;

    // 临时隐藏 Canvas，找到下层元素
    canvas.style.pointerEvents = "none";
    const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
    canvas.style.pointerEvents = "auto";

    // 直接触发下层元素的点击
    if (elementBelow) {
      (elementBelow as HTMLElement).click();
    }
  };

  return (
    <div className="pointer-events-auto h-full w-full" onClick={handleClick}>
      <RiveComponent className="h-full w-full" />
    </div>
  );
}
