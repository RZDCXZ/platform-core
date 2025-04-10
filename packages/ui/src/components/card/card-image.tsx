import type { ImgHTMLAttributes } from "react";
import { forwardRef } from "react";

export type CardImageProps = ImgHTMLAttributes<HTMLImageElement>;

const CardImage = forwardRef<HTMLElement, CardImageProps>(
  ({ ...props }, ref) => {
    return (
      <figure ref={ref}>
        <img alt="Card" {...props} />
      </figure>
    );
  },
);

CardImage.displayName = "CardImage";

export default CardImage;
