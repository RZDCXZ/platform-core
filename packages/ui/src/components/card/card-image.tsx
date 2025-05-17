import { forwardRef } from "react";

import type { ImgHTMLAttributes } from "react";

export type CardImageProps = ImgHTMLAttributes<HTMLImageElement>;

const CardImage = forwardRef<HTMLElement, CardImageProps>(
  ({ ...props }, ref) => (
    <figure ref={ref}>
      <img alt="Card" {...props} />
    </figure>
  ),
);

CardImage.displayName = "CardImage";

export default CardImage;
