import { forwardRef } from "react";
import Slider from "react-slick";

import type { HTMLAttributes } from "react";

import "slick-carousel/slick/slick.css";

import "slick-carousel/slick/slick-theme.css";

export type CarouselProps = HTMLAttributes<HTMLDivElement> & {
  dots?: boolean;
  infinite?: boolean;
  speed?: number;
  slidesToShow?: number;
  slidesToScroll?: number;
  autoplay?: boolean;
  autoplaySpeed?: number;
  pauseOnHover?: boolean;
  vertical?: boolean;
  dotsClass?: string;
};
const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  (
    {
      dots = true,
      infinite = true,
      speed = 500,
      slidesToShow = 1,
      slidesToScroll = 1,
      autoplay = true,
      autoplaySpeed = 3000,
      pauseOnHover = true,
      vertical = false,
      dotsClass = "slick-dots",
      children,
      ...props
    },
    ref,
  ) => {
    const settings = {
      dots,
      infinite,
      speed,
      slidesToShow,
      slidesToScroll,
      autoplay,
      autoplaySpeed,
      pauseOnHover,
      vertical,
      dotsClass,
    };

    return (
      <div className="h-full w-full !rounded" ref={ref} {...props}>
        <Slider {...settings}>{children}</Slider>
      </div>
    );
  },
);

Carousel.displayName = "Carousel";

export default Carousel;
