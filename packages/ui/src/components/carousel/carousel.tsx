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
const Carousel = ({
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
}: CarouselProps) => {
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
    <div className="h-full w-full !rounded" {...props}>
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- 遗留问题，暂时忽略 */}
      <Slider {...settings}>{children as any}</Slider>
    </div>
  );
};

Carousel.displayName = "Carousel";

export default Carousel;
