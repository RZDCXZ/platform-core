import { forwardRef, type HTMLAttributes, type ReactElement } from "react";

export type CarouselItemWidth = "full" | "half";

export type CarouselItemProps = HTMLAttributes<HTMLDivElement> & {
  src: string;
};

const CarouselItem = forwardRef<HTMLDivElement, CarouselItemProps>(
  ({ src, className, children, ...props }, ref): ReactElement => (
    <div className={`relative ${className}`} ref={ref} {...props}>
      <img
        alt="carousel-item"
        className={`ui-h-[300] ui-w-full object-cover ${className}`}
        src={src}
      />
      {children}
    </div>
  ),
);

CarouselItem.displayName = "CarouselItem";

export default CarouselItem;
